import { Footer } from "./footer"
import { Header } from "./header"

/** Header, content and footer of every public page. */
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenu" tabIndex={-1} className="min-h-[70vh] overflow-x-clip outline-none">
        {children}
      </main>
      <Footer />
    </>
  )
}

/** The coloured sheet a page opens with. */
export function PageHead({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-brand text-white">
      <div className="wrap pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
        <h1 className="cut cut-1 max-w-[14ch] wrap-anywhere">{title}</h1>
        {intro && <p className="mt-5 max-w-[34rem] text-xl leading-normal">{intro}</p>}
        {children}
      </div>
    </div>
  )
}
