import { redirect } from "next/navigation";

// A calculadora passou para a secção do IRPS 2027.
export default function CalculadoraPage() {
  redirect("/irps/calculadora");
}
