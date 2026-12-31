import { Helmet } from 'react-helmet-async'
import home from './home.html?raw'
import './personal.css'

// This is trusted, repository-authored markup. Never interpolate user input,
// fetched content, or other untrusted HTML into this template.
export function PersonalHome() {
  return (
    <>
      <Helmet>
        <title>Nik Patel — Founder, Engineer, AI Practitioner</title>
        <meta name="description" content="Nik Patel's work, AI experiments, writing, and life outside technology." />
        <link rel="canonical" href="https://nik-patel.com/" />
        <meta property="og:title" content="Nik Patel — Founder, Engineer, AI Practitioner" />
        <meta property="og:description" content="AI, entrepreneurship, experiments, writing, and life beyond the keyboard." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://nik-patel.com/" />
      </Helmet>
      <div className="np-site" dangerouslySetInnerHTML={{ __html: home }} />
    </>
  )
}
