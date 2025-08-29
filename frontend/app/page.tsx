"use client";

import { useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";
import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  PlusCircle,
  Trash,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

type Transaction = {
  id: string;
  text: string;
  amount: number;
  created_at: string;
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [text, setText] = useState<string>("");
  const [amount, setAmount] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  // Charger toutes les transactions
  const getTransactions = async () => {
    try {
      const res = await api.get<Transaction[]>("transactions/");
      setTransactions(res.data);
    } catch (error) {
      toast.error("Erreur de chargement");
      console.error("Erreur de chargement ", error);
    }
  };

  // Supprimer une transaction
  const deleteTransaction = async (id: string) => {
    try {
      await api.delete(`transactions/${id}/`);
      getTransactions();
      toast.success("Transaction supprimée");
    } catch (error) {
      toast.error("Erreur de suppression de transaction");
      console.error("Erreur de suppression de transaction", error);
    }
  };

  // Ajouter une transaction
  const addTransaction = async () => {
    if (text.trim() === "" || amount === "" || isNaN(Number(amount))) {
      toast.error("Merci de remplir les champs correctement");
      return;
    }

    setLoading(true);
    try {
      await api.post<Transaction>("transactions/", {
        text,
        amount: Number(amount),
      });

      getTransactions();
      const modal = document.getElementById(
        "my_modal_3"
      ) as HTMLDialogElement | null;
      if (modal) modal.close();

      toast.success("Transaction ajoutée");
      setText("");
      setAmount("");
    } catch (error) {
      toast.error("Erreur lors de l'ajout de la transaction");
      console.error("Erreur lors de l'ajout de transaction", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTransactions();
  }, []);

  // Calculs
  const amounts = transactions.map((t) => Number(t.amount) || 0);
  const balance = amounts.reduce((acc, item) => acc + item, 0) || 0;
  const income = amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0) || 0;
  // const expense = amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0;
    const expense = Math.abs(
  amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0
);
  const ratio = income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0;


  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-full h-fit flex justify-center flex-col items-center">
      {/* Navbar */}
      <div className="navbar bg-base-100 shadow-sm ">
        <div className="navbar-start">
          <div className="dropdown">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h7"
                />
              </svg>
            </div>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
            >
              <li>
                <a>Homepage</a>
              </li>
              <li>
                <a>Portfolio</a>
              </li>
              <li>
                <a>About</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="navbar-center">
          <a className="btn btn-ghost text-xl">daisyUI</a>
        </div>
      </div>

      {/* Résumé */}
      <div className="w-2/3 flex flex-col gap-4">
        <div className="flex justify-between rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
          <div className="flex flex-col gap-1">
            <div className="badge badge-soft">
              <Wallet className="w-4 h-4" />
              Votre solde
            </div>
            <div className="stat-value">{Number(balance).toFixed(2)} f</div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="badge badge-soft badge-success">
              <ArrowUpCircle className="w-4 h-4" />
              Revenus
            </div>
            <div className="stat-value">{Number(income).toFixed(2)} f</div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="badge badge-soft badge-error">
              <ArrowDownCircle className="w-4 h-4" />
              Dépenses
            </div>
            <div className="stat-value">{Number(expense).toFixed(2)} f</div>
          </div>
        </div>

        {/* Ratio */}
        <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
          <div className="flex justify-between items-center mb-1">
            <div className="badge badge-soft badge-warning gap-1">
              <Activity className="w-4 h-4" />
              Dépense vs Revenus
            </div>
            <div>{Number(ratio).toFixed(0)} %</div>
          </div>
          <progress
            className="progress progress-warning w-full"
            value={ratio}
            max={100}
          />
        </div>

        {/* Bouton ajouter */}
        <button
          className="btn btn-warning"
          onClick={() =>
            (document.getElementById("my_modal_3") as HTMLDialogElement).showModal()
          }
        >
          <PlusCircle className="w-4 h-4" />
          Ajouter une transaction
        </button>

        {/* Table des transactions */}
        <div className="overflow-x-auto rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Montant</th>
                <th>Date & heure</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, index) => (
                <tr key={t.id}>
                  <th>{index + 1}</th>
                  <td>{t.text}</td>
                  <td className="font-semibold flex items-center gap-2 ">
                    {t.amount > 0 ? (
                      <TrendingUp className="text-success w-6 h-6" />
                    ) : (
                      <TrendingDown className="text-error w-6 h-6" />
                    )}
                    {t.amount > 0 ? `+ ${t.amount}` : `${t.amount}`}
                  </td>
                  <td>{formatDate(t.created_at)}</td>
                  <td>
                    <button
                      title="Supprimer"
                      className="btn btn-sm btn-error btn-soft"
                      onClick={() => deleteTransaction(t.id)}
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal ajout */}
        <dialog id="my_modal_3" className="modal backdrop-blur">
          <div className="modal-box border-2 border-warning/10 border-dashed">
            <form method="dialog">
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                ✕
              </button>
            </form>
            <h3 className="font-bold text-lg">Ajouter une transaction!</h3>

            <div className="flex flex-col gap-4 mt-4">
              <div className="flex flex-col gap-2">
                <label className="label">Texte</label>
                <input
                  type="text"
                  name="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Entrer le texte"
                  className="input w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="label">
                  Montant (+positif, -négatif)
                </label>
                <input
                  type="number"
                  name="amount"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  placeholder="Entrer le montant"
                  className="input w-full"
                />
              </div>

              <button
                className="w-full btn btn-warning"
                onClick={addTransaction}
                disabled={loading}
              >
                <PlusCircle className="w-4 h-4" /> Ajouter
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </div>
  );
}
