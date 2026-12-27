import { useQuery } from "@tanstack/react-query"
import { Google } from "./google"
import { Networks } from "./networks"
import { Loaded, Section } from "./parts"
import { infoQuery } from "@/lib/info"

export function Settings() {
  const query = useQuery(infoQuery())
  return (
    <Section title="Réglages">
      <h2 className="cut cut-3 mt-8 text-brand">Réseaux sociaux</h2>
      <p className="mt-2 max-w-xl text-muted-foreground">Leurs icônes sont dans le menu du téléphone. Elles ouvrent vos pages.</p>
      <Loaded query={query}>{({ socials }) => <Networks socials={socials} />}</Loaded>
      <Google />
    </Section>
  )
}
