import { useEffect, useState } from 'react'
import { api } from '../api'

export function HomePage() {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [games, setGames] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [categories, setCategories] = useState([])
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api
      .games(search)
      .then((data) => {
        if (active) setGames(data.results || [])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [search])

  const openGame = (game) => {
    setSelected(game)
    setCategories([])
    setDetailError('')
    api
      .categories(game.id)
      .then((data) => setCategories(data.results || []))
      .catch((err) => setDetailError(err.message))
  }

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Orquestado con Docker</p>
        <h1>Discover games. <span>Chase records.</span></h1>
        <p className="lede">
          A React client consuming a Django REST API that proxies Speedrun.com.
          MySQL, backend and frontend run as three containers on one private network.
        </p>
        <form
          className="search"
          onSubmit={(event) => {
            event.preventDefault()
            setSearch(query.trim())
            setSelected(null)
          }}
        >
          <input
            aria-label="Search games"
            placeholder="Search a game by name…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" className="button">Search</button>
        </form>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>{search ? `Results for “${search}”` : 'Featured games'}</h2>
          <span className="badge">{games.length} shown</span>
        </div>

        {error && <p className="alert">{error}</p>}
        {loading && <p className="muted">Loading games from the API…</p>}

        <div className="grid">
          {games.map((game) => (
            <button
              type="button"
              key={game.id}
              className={`card ${selected?.id === game.id ? 'active' : ''}`}
              onClick={() => openGame(game)}
            >
              <div className="cover">
                {game.cover ? (
                  <img src={game.cover} alt="" />
                ) : (
                  <span>{game.name.slice(0, 1)}</span>
                )}
              </div>
              <h3>{game.name}</h3>
              <p className="muted">{game.release_year || 'Release year unknown'}</p>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <section className="section detail">
          <div className="section-heading">
            <div>
              <h2>{selected.name}</h2>
              <p className="muted">Categories available on Speedrun.com</p>
            </div>
            <button type="button" className="button ghost small" onClick={() => setSelected(null)}>Close</button>
          </div>
          {detailError && <p className="alert">{detailError}</p>}
          <div className="chips">
            {categories.map((category) => (
              <span className="chip" key={category.id}>
                {category.name}
                <small>{category.type}</small>
              </span>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
