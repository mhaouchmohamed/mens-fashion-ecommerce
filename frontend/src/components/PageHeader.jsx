function PageHeader({ title, description }) {
  return (
    <header className="mb-8 border-b border-sand-200 pb-6 sm:mb-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sand-700">{description}</p>}
    </header>
  )
}

export default PageHeader