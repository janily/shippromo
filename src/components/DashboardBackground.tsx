export function DashboardBackground() {
  return (
    <>
      <div className="noise-overlay"></div>
      <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-background">
        <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] bg-primary/8 rounded-full blur-[140px] animate-blob"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-amber-700/5 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
      </div>
    </>
  );
}
