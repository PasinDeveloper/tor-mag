import TorrentConverter from "./components/TorrentConverter";

export default function Home() {
  return (
    <main className="app-shell overflow-hidden px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-4xl items-center justify-center">
        <section className="w-full">
          <div className="mb-8 text-center sm:mb-10">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.28em] text-(--foreground-muted)">
              .torrent to magnet link converter
            </p>
            <h1 className="display-title text-5xl leading-[0.95] text-foreground sm:text-6xl lg:text-7xl">
              Upload a torrent file.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-(--foreground-muted) sm:text-base">
              Drop a `.torrent` file or click the upload area to inspect it
              immediately.
            </p>
          </div>

          <TorrentConverter />
        </section>
      </div>
    </main>
  );
}
