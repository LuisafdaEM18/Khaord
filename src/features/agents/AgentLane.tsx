import { useState, type KeyboardEvent } from "react"
import { IDEA, setStation, stationById, STATIONS, useStation, type StationId } from "./stations"

export function AgentLane({ mode }: { mode: "full" | "compact" }) {
  const selectedId = useStation()
  const station = stationById(selectedId)
  const [paused, setPaused] = useState(false)

  function choose(id: StationId, navigate: boolean) {
    setStation(id)
    if (navigate) location.hash = "agentes"
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = STATIONS.findIndex((item) => item.id === selectedId)
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      choose(STATIONS[(index + 1) % STATIONS.length].id, false)
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      choose(STATIONS[(index - 1 + STATIONS.length) % STATIONS.length].id, false)
    }
  }

  return (
    <div className="app console">
      <div className="app-bar">
        <span>
          <b>Torneos de pádel</b>, recorrido
        </span>
        <span className="console-bar-side">
          <span className="mono">
            {station.index} {station.name.toLowerCase()}
            {station.live ? " · en curso" : " · en espera"}
          </span>
          {mode === "full" ? (
            <button type="button" className="btn btn--line btn--small" onClick={() => setPaused((value) => !value)}>
              {paused ? "Reanudar señal" : "Pausar señal"}
            </button>
          ) : null}
        </span>
      </div>
      <div className="app-body">
        <div className={mode === "compact" ? "prompt prompt--line" : "prompt"}>
          <span className="mono" style={{ color: "var(--accent)" }}>
            idea&gt;
          </span>
          <span>{IDEA}</span>
        </div>

        <div
          className={paused ? "lane is-paused" : "lane"}
          role={mode === "full" ? "tablist" : "group"}
          aria-label="Estaciones del recorrido"
          onKeyDown={onKeyDown}
        >
          <div className="lane-wire" aria-hidden="true">
            <span className="lane-signal" />
          </div>
          {STATIONS.map((item) => {
            const picked = item.id === selectedId
            return (
              <button
                key={item.id}
                type="button"
                role={mode === "full" ? "tab" : undefined}
                id={mode === "full" ? `station-${item.id}` : undefined}
                aria-selected={mode === "full" ? picked : undefined}
                aria-current={picked ? "true" : undefined}
                className={["lane-stop", item.live ? "is-live" : "", picked ? "is-picked" : ""].filter(Boolean).join(" ")}
                onClick={() => choose(item.id, mode === "compact")}
              >
                <span className="lane-ico" aria-hidden="true">
                  {item.live ? <span className="spin" /> : null}
                  {item.icon}
                </span>
                <span className="lane-copy">
                  <span className="lane-idx">{item.index}</span>
                  <span className="lane-name">{item.name}</span>
                  <span className="st">{item.live ? "pensando" : "espera"}</span>
                </span>
              </button>
            )
          })}
        </div>

        {mode === "full" ? (
          <div className="console-read">
            <article
              className={station.live ? "station-read is-live" : "station-read"}
              role="tabpanel"
              id="station-panel"
              aria-labelledby={`station-${station.id}`}
            >
              <p className="station-who">
                <span className="lane-idx">{station.index}</span>
                {station.live ? "Trabajando ahora" : "Después del MVP"}
              </p>
              <h2 className="station-title">{station.name}</h2>
              <p>{station.summary}</p>
              <ul className="station-tags">
                {station.badges.map((badge) => (
                  <li key={badge}>{badge}</li>
                ))}
              </ul>
            </article>
            <div className="log console-log" aria-label={`Registro de ${station.name}`}>
              {station.log.map((line) => (
                <div key={line.text} className={["in", line.tone].filter(Boolean).join(" ")}>
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {mode === "compact" || station.chips.length > 0 ? (
          <div className="out console-out">
            {(mode === "compact" ? stationById("requisitos") : station).chips.map((chip) => (
              <span key={chip.id} className="chip in">
                <b>{chip.id}</b>
                {chip.label}
              </span>
            ))}
          </div>
        ) : null}

        {mode === "compact" ? (
          <a className="btn btn--line console-open" href="#agentes">
            Ver el equipo <span className="arr" aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
    </div>
  )
}
