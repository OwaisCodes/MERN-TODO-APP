import { CheckCircle2, Circle, ListTodo, AlertCircle } from "lucide-react";

const StatsCards = ({ stats }) => {
  const cards = [
    {
      label: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      color: "purple",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Circle,
      color: "orange",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      icon: AlertCircle,
      color: "red",
    },
  ];

  return (
    <section className="stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article className="stat-card" key={card.label}>
            <div className={`stat-icon ${card.color}`}>
              <Icon size={21} />
            </div>

            <div>
              <p>{card.label}</p>
              <h3>{card.value}</h3>
            </div>
          </article>
        );
      })}
    </section>
  );
};

export default StatsCards;