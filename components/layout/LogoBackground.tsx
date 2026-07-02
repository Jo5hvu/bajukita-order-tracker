import Image from "next/image";

type LogoBackgroundProps = {
  children: React.ReactNode;
};

export default function LogoBackground({ children }: LogoBackgroundProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F4F8F7] p-6 text-[#073D4D]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(7,61,77,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(7,61,77,0.07) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
        <Image
          src="/bajukita-logo.png"
          alt=""
          width={760}
          height={760}
          className="h-[34rem] w-[34rem] max-w-[90vw] object-contain md:h-[48rem] md:w-[48rem]"
          priority
        />
      </div>

      <div className="relative z-10">{children}</div>
    </main>
  );
}
