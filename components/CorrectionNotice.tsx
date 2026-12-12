// One sentence, one component. UK /best/* roundups render it from
// GuideLayout, the four US /us/best-* comparisons render it at the end of
// the article, and /ai-info renders it at the foot of that page. The
// wording is fixed and must not mention a price: this site does not
// display a cached price.

export default function CorrectionNotice() {
  return (
    <p className="correction-notice">
      Spot an outdated detail or broken link? Email{' '}
      <a href="mailto:pestproindex@zohomail.eu">pestproindex@zohomail.eu</a> and we&apos;ll update it.
    </p>
  );
}
