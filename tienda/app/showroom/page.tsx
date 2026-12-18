import type { Metadata } from "next";
import { Desfile } from "@/components/Desfile";

export const metadata: Metadata = { title: "Showroom" };

export default function Showroom() {
  return <Desfile />;
}
