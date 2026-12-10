import { supabase } from "@/lib/supabase";
import { adventures } from "@/data/adventures";
import StatisticsTimeline from "@/components/statistics/timeline/StatisticsTimeline";

export type StatisticsOverview = {
    rides: number;
    distance: number;
    hours: number;
    calories: number;
    elevation: number;
    states: number;
    countries: number;
    adventures: number;
    averageYearDistance: number;
    averageSpeed: number;
    longestRide: number;
    longestRideYear: number;
};

export type AnnualHistoryItem = {
    year: number;
    rides: number;
    distance: number;
    hours: number;
    calories: number;
    elevation: number;
    averageSpeed: number;
    longestRide: number;
    shortestRide: number;
    monthly: {
        month: number;
        rides: number;
        distance: number;
        hours: number;
        calories: number;
        elevation: number;
    }[];
};

class StatisticsService {

    private parseDuration(duracao: string | null): number {
        if (!duracao) return 0;

        const [horas, minutos, segundos] = duracao
            .split(":")
            .map(Number);

        return horas * 3600 + minutos * 60 + segundos;
    }

        async getAnnualHistory(): Promise<AnnualHistoryItem[]> {
        const atividades = await this.getAllActivities();
        const currentYear = new Date().getFullYear();

        const result: AnnualHistoryItem[] = [];

        for (let year = 2009; year <= currentYear; year++) {
            const registrosAno = atividades.filter(
                (atividade) => atividade.data?.slice(0, 4) === String(year)
            );

            const monthly = [];

            for (let month = 1; month <= 12; month++) {
                const registrosMes = registrosAno.filter(
                    (atividade) =>
                        Number(atividade.data?.slice(5, 7)) === month
                );

                const monthHours = registrosMes.reduce(
                    (total, atividade) =>
                        total + this.parseDuration(atividade.duracao),
                    0
                ) / 3600;

                monthly.push({
                    month,
                    rides: registrosMes.length,
                    distance: registrosMes.reduce(
                        (total, atividade) => total + Number(atividade.distancia ?? 0), 0
                    ),
                    hours: monthHours,
                    calories: registrosMes.reduce(
                        (total, atividade) => total + Number(atividade.calorias ?? 0), 0
                    ),
                    elevation: registrosMes.reduce(
                        (total, atividade) => total + Number(atividade.ganho_elevacao ?? 0), 0
                    ),
                });
            }

            const hours = monthly.reduce((total, item) => total + item.hours, 0);
            const distance = monthly.reduce((total, item) => total + item.distance, 0);

            const distancesValidas = registrosAno
                .map((atividade) => Number(atividade.distancia ?? 0))
                .filter((valor) => valor > 0);

            result.push({
                year,
                rides: registrosAno.length,
                distance,
                hours,
                calories: monthly.reduce((total, item) => total + item.calories, 0),
                elevation: monthly.reduce((total, item) => total + item.elevation, 0),
                averageSpeed: hours > 0 ? distance / hours : 0,
                longestRide: distancesValidas.length ? Math.max(...distancesValidas) : 0,
                shortestRide: distancesValidas.length ? Math.min(...distancesValidas) : 0,
                monthly,
            });
        }

        return result.reverse();
    }

    async getOverview(): Promise<StatisticsOverview> {

        const { data, error } = await supabase
            .from("atividades")
            .select(
                "distancia, duracao, calorias, ganho_elevacao, data"
            );

        if (error) {

            console.error(
                "Erro ao carregar estatísticas:",
                error
            );

            return {
                rides: 0,
                distance: 0,
                hours: 0,
                calories: 0,
                elevation: 0,
                states: 0,
                countries: 0,
                adventures: 0,
                averageYearDistance: 0,
                averageSpeed: 0,
                longestRide: 0,
                longestRideYear: 0,
            };
            
        }
        

        const atividades = data ?? [];

        // --------------------------------
        // PEDALADAS
        // --------------------------------

        const rides = atividades.length;


        // --------------------------------
        // DISTÂNCIA
        // --------------------------------

        const distance = atividades.reduce(
            (total, atividade) =>
                total +
                Number(atividade.distancia ?? 0),
            0
        );


        // --------------------------------
        // CALORIAS
        // --------------------------------

        const calories = atividades.reduce(
            (total, atividade) =>
                total +
                Number(atividade.calorias ?? 0),
            0
        );


        // --------------------------------
        // ALTIMETRIA
        // --------------------------------

        const elevation = atividades.reduce(
            (total, atividade) =>
                total +
                Number(
                    atividade.ganho_elevacao ?? 0
                ),
            0
        );


        // --------------------------------
        // HORAS
        // --------------------------------

        let totalSegundos = 0;

        atividades.forEach((atividade) => {

            if (!atividade.duracao) return;

            const [
                horas,
                minutos,
                segundos,
            ] = atividade.duracao
                .split(":")
                .map(Number);

            totalSegundos +=
                horas * 3600 +
                minutos * 60 +
                segundos;

        });

        const hours =
            totalSegundos / 3600;


        // --------------------------------
        // MÉDIA KM / ANO
        // --------------------------------

        const years = new Set(
            atividades
                .filter((atividade) => atividade.data)
                .map((atividade) =>
                    new Date(
                        atividade.data
                    ).getFullYear()
                )
        );

        const averageYearDistance =
            years.size > 0
                ? distance / years.size
                : 0;


        // --------------------------------
        // VELOCIDADE MÉDIA
        // --------------------------------

        const averageSpeed =
            hours > 0
                ? distance / hours
                : 0;


        // --------------------------------
        // PEDAL MAIS LONGO
        // --------------------------------

        const maiorPedal =
            atividades.length > 0
                ? atividades.reduce((maior, atividade) => {

                    const distanciaAtual =
                        Number(atividade.distancia ?? 0);

                    const distanciaMaior =
                        Number(maior.distancia ?? 0);

                    return distanciaAtual > distanciaMaior
                        ? atividade
                        : maior;

                })
                : null;

        const longestRide =
            maiorPedal
                ? Number(maiorPedal.distancia ?? 0)
                : 0;

        const longestRideYear =
            maiorPedal?.data
                ? new Date(
                    maiorPedal.data
                ).getFullYear()
                : 0;

        console.log("MAIOR PEDAL:", maiorPedal);
        console.log("ANO DO MAIOR PEDAL:", longestRideYear);


        // --------------------------------
        // RESULTADO
        // --------------------------------

        return {

            rides,

            distance,

            hours,

            calories,

            elevation,

            // Temporariamente mantidos
            // até termos esses dados estruturados.
            states: 6,

            countries: 2,

            adventures:
                adventures.length,

            averageYearDistance,

            averageSpeed,

            longestRide,
            longestRideYear,

        };
    } 
        private async getAllActivities() {
            const pageSize = 1000;
            let from = 0;
            let allActivities: any[] = [];

        while (true) {
            const { data, error } = await supabase
                .from("atividades")
                .select(
                    "data, distancia, duracao, calorias, ganho_elevacao"
                )
                .gte("data", "2009-01-01")
                .order("data", { ascending: true })
                .range(from, from + pageSize - 1);

            if (error) {
                throw error;
            }

            allActivities = allActivities.concat(data ?? []);

            if (!data || data.length < pageSize) {
                break;
            }

            from += pageSize;
        }

        return allActivities;
    }

    }



export default new StatisticsService();