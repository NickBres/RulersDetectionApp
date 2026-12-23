import { Reveal } from './Reveal'

const TEAM = [
  { role: 'Students', people: ['Nikita Breslavsky', 'Barak Finkel'] },
  { role: 'Academic supervisor', people: ['Prof. Lee-Ad Gottlieb'], org: 'Ariel University' },
  { role: 'Numismatic expert', people: ['Yaniv David Levy'], org: 'Israel Antiquities Authority' },
]

export function About({ intro }: { intro: boolean }) {
  return (
    <section id="about" className="wrap py-[clamp(4rem,8vw,9rem)]">
      <Reveal animate={intro} className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-8 min-[761px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <h2 className="text-[clamp(2.25rem,5vw,6rem)] leading-none font-medium tracking-[-0.02em]">About the project</h2>
        <div className="space-y-5 text-[clamp(1.125rem,1.5vw,1.75rem)] leading-[1.45] text-pretty">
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
      </Reveal>
      <Reveal animate={intro} className="mt-[clamp(3rem,6vw,7rem)]">
        <dl className="grid gap-x-8 gap-y-8 min-[761px]:grid-cols-3">
          {TEAM.map(({ role, people, org }) => (
            <div key={role}>
              <dt className="text-base text-muted">{role}</dt>
              {people.map((name) => (
                <dd key={name} className="mt-1 text-[clamp(1.25rem,1.8vw,2.125rem)] leading-tight font-semibold tracking-tight">
                  {name}
                </dd>
              ))}
              {org && <dd className="mt-1 text-base text-muted">{org}</dd>}
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
