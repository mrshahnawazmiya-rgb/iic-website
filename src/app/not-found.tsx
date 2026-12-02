import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap notfound">
      <p className="eyebrow">LOST THE SPARK?</p>
      <h1 className="mega grad" style={{ ['--len' as string]: 4 }}>404</h1>
      <p className="lead">That page does not exist. Pick a subject to keep studying.</p>
      <div className="ctas"><Link className="btn primary" href="/">Back to iic</Link></div>
    </div>
  );
}
