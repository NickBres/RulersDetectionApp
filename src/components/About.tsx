import { Reveal } from './Reveal'

const TEAM = [
  { role: 'Students', people: ['Nikita Breslavsky', 'Barak Finkel'] },
  { role: 'Academic supervisor', people: ['Prof. Lee-Ad Gottlieb'], org: 'Ariel University' },
  { role: 'Numismatic expert', people: ['Yaniv David Levy'], org: 'Israel Antiquities Authority' },
]

export function About({ intro }: { intro: boolean }) {
  return (
    <section id="about" className="mx-auto mt-24 max-w-5xl scroll-mt-10">
      <Reveal animate={intro}>
        <h2 className="text-center font-display text-3xl font-semibold tracking-tight text-stone-50">About the project</h2>
      </Reveal>
      <Reveal animate={intro} className="card mt-10 grid gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">
        <div className="space-y-4 text-sm leading-relaxed text-stone-400 sm:text-base">
          <p>
            Hasmonean Coin Identifier began as our B.Sc. final project at Ariel University, carried out with the Israel
            Antiquities Authority and completed in February 2025.
          </p>
          <p>
            The goal was to identify which Hasmonean ruler issued a coin. Experts do this by reading the inscription,
            which takes time and specialist knowledge, and many coins are worn. We trained one model on 844 coin images
            to find the Paleo-Hebrew letters, and a second to infer the ruler from them.
          </p>
        </div>
        <dl className="space-y-5">
          {TEAM.map(({ role, people, org }) => (
            <div key={role}>
              <dt className="text-xs text-stone-500">{role}</dt>
              {people.map((name) => (
                <dd key={name} className="mt-1 font-medium text-stone-100">
                  {name}
                </dd>
              ))}
              {org && <dd className="text-sm text-stone-400">{org}</dd>}
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
