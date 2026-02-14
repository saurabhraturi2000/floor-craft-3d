import { ConfigPanel } from './components/ConfigPanel';
import { Scene } from './components/Scene';

function App() {
  return (
    <div className="app-shell h-screen w-screen overflow-hidden">
      <main className="flex h-full w-full flex-col lg:flex-row">
        <section className="relative h-[62vh] overflow-hidden border-b border-slate-800 lg:h-full lg:basis-[70%] lg:border-b-0 lg:border-r">
          <Scene />
        </section>

        <section className="h-[38vh] bg-gradient-to-b from-slate-900 to-slate-950 lg:h-full lg:basis-[30%]">
          <ConfigPanel />
        </section>
      </main>
    </div>
  );
}

export default App;
