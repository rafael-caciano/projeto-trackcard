import { getHours } from 'date-fns';

// Formata uma data para string YYYY-MM-DD em horário local
const toLocalDateString = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Retorna a meta da hora exata selecionada (Flash Hora)
// goals: HourlyGoal[] ou GoalSnapshot[] (ambos têm storeId, hour, quantity e startDate ou date)
export const calculateAccumulatedGoal = (hourlyGoals, currentDate) => {
  const currentHour = getHours(currentDate);
  const todayStr = toLocalDateString(currentDate);

  const goal = hourlyGoals.find(g => {
    const goalDateStr = (g.startDate || g.date || '').substring(0, 10);
    return goalDateStr === todayStr && g.hour === currentHour;
  });

  return goal ? (goal.quantity || 0) : 0;
};

// Calcula quantidade de cartões vendidos acumulada até a hora atual
export const calculateAccumulatedSales = (sales, currentDate) => {
  const currentHour = getHours(currentDate);
  const todayStr = toLocalDateString(currentDate);

  return sales
    .filter(sale => {
      const saleDateStr = toLocalDateString(new Date(sale.saleDate));
      return saleDateStr === todayStr;
    })
    .filter(sale => getHours(new Date(sale.saleDate)) <= currentHour)
    .length;
};

// Gera ranking de lojas
export const generateRanking = (stores, hourlyGoals, sales, currentDate) => {
  const ranking = stores.map(store => {
    const storeGoals = hourlyGoals.filter(g => g.storeId === store.id);
    const storeSales = sales.filter(s => s.storeId === store.id);

    const accumulatedGoal = calculateAccumulatedGoal(storeGoals, currentDate);
    const accumulatedSales = calculateAccumulatedSales(storeSales, currentDate);
    const balance = accumulatedSales - accumulatedGoal;

    return {
      ...store,
      accumulatedGoal,
      accumulatedSales,
      balance,
      status: balance >= 0 ? 'surplus' : 'deficit'
    };
  });

  // Ordena: positivos em cima (maiores primeiro), negativos abaixo (menos negativos primeiro)
  return ranking.sort((a, b) => b.balance - a.balance);
};