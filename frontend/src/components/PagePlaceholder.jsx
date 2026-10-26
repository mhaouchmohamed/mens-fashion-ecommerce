// Composant temporaire : affiche le titre d'une page pas encore construite
function PagePlaceholder({ title, children }) {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold' }}>{title}</h1>
      {children}
    </div>
  )
}

export default PagePlaceholder