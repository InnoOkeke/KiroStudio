export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Kiro Studio</h1>
        <p className="text-xl text-muted-foreground mb-8">
          The Complete Spec-Driven Development Platform
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl">
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Spec Builder</h2>
            <p className="text-sm text-muted-foreground">
              AI-powered EARS requirements generation
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Property Designer</h2>
            <p className="text-sm text-muted-foreground">
              Visual property-based test creation
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Dev Journal</h2>
            <p className="text-sm text-muted-foreground">
              Auto-generate DEVLOG from git commits
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Context Manager</h2>
            <p className="text-sm text-muted-foreground">
              Smart file selection and optimization
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Session Replay</h2>
            <p className="text-sm text-muted-foreground">
              Record and replay development sessions
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Dashboard</h2>
            <p className="text-sm text-muted-foreground">
              Central hub with project metrics
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
