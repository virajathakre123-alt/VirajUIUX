'use client'

import dynamic from 'next/dynamic'
import styles from './MirageWorkSection.module.css'

const MirageWorkSection = dynamic(() => import('./MirageWorkSection'), {
  ssr: false,
  loading: () => <div id="work" className={styles.runway}><section className={styles.section} aria-label="Selected work" /></div>,
})

export default MirageWorkSection
