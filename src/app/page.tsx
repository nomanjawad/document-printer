import ExpenseForm from "@/components/ExpenseForm";
import AppHeader from "@/components/AppHeader";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <ExpenseForm />
      </div>
    </main>
  );
}
