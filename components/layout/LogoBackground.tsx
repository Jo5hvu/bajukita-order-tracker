type LogoBackgroundProps = {
  children: React.ReactNode;
};

export default function LogoBackground({ children }: LogoBackgroundProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-orange-50 p-6">
      <div className="pointer-events-none absolute right-[-8rem] top-[-8rem] flex h-[28rem] w-[28rem] items-center justify-center rounded-full border-[3rem] border-orange-100/70 text-[9rem] font-black text-orange-100/70">
        BK
      </div>

      <div className="relative z-10">{children}</div>
    </main>
  );
}
