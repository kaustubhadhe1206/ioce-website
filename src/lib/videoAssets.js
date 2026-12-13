/**
 * Filenames expected at VITE_VIDEO_BASE_URL (or the Supabase `videos`
 * bucket). Upload the compressed files from /videos-web at the project
 * root under these exact names.
 */
export const VIDEO_ASSETS = {
  heroLoop: 'hero-bg-loop.mp4',
  watchHowItWorks: 'how-hypnotherapy-can-help-you.mp4',
  invisibleBarrier: 'repeating-the-same-patterns.mp4',
  whatIsHypnoReiki: 'what-is-hypnoreiki.mp4',
  whyTrustIoce: 'why-trust-ioce.mp4',

  // Silent, lighter copies of the three videos above, for the section
  // backgrounds. They play muted for every visitor who scrolls past, so
  // the full versions with sound load only on "Watch Video".
  invisibleBarrierBg: 'repeating-the-same-patterns-bg.mp4',
  whatIsHypnoReikiBg: 'what-is-hypnoreiki-bg.mp4',
  whyTrustIoceBg: 'why-trust-ioce-bg.mp4',

  testimonialRahul: 'testimonial-rahul.mp4',
  testimonialShweta: 'testimonial-shweta.mp4',
  testimonialRajesh: 'testimonial-rajesh.mp4',
  testimonialKarishma: 'testimonial-karishma.mp4',

  // "Are you or your loved ones experiencing the following?" hover-to-play clips.
  issueSmoking: 'v1_Smoking.mp4',
  issueAnxiety: 'v1_Anxiety.mp4',
  issueSelfDoubt: 'v1_Self-Doubt.mp4',
  issueAnger: 'v1_Anger.mp4',
  issueBurnout: 'v1_Burnout.mp4',
  issueDecisionFatigue: 'v1_Decision Fatigue.mp4',
  issueImposterSyndrome: 'v1_Imposter Syndrome.mp4',
  issueJobInterviewAnxiety: 'v1_Job Interview Anxiety.mp4',
  issueOverthinking: 'v1_Overthinking.mp4',
  issueRelationships: 'v1_Relationships.mp4',
  issueSleepDeprivation: 'v1_Sleep_.mp4',
};
