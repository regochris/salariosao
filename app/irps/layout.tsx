import { NavIrps } from "@/components/irps/NavIrps";

export default function IrpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavIrps />
      {children}
    </>
  );
}
