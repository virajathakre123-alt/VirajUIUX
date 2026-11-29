import Header from '@/components/layout/Header'
import HeroScatteredGallery from '@/components/sections/HeroScatteredGallery'
import IntroductionSection from '@/components/sections/IntroductionSection'
import ProcessSection from '@/components/sections/ProcessSection'
import SkillsFlyThroughSection from '@/components/sections/SkillsFlyThroughSection'
import MirageWorkSectionDynamic from '@/components/sections/MirageWorkSectionDynamic'
import ContactSection from '@/components/sections/ContactSection'
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroScatteredGallery />
        <IntroductionSection />
        <ProcessSection />
        <SkillsFlyThroughSection />
        <MirageWorkSectionDynamic />
        <ContactSection />
      </main>
    </>
  )
}
