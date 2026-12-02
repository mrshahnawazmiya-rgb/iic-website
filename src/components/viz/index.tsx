'use client';

import { BicViz, CciViz, ConnViz, ImpViz, PropViz, TtViz } from './logic-basic';
import { BoolViz, CircViz, DigViz, LawsViz, TautViz } from './logic-mid';
import { AdderViz, InferViz, KmapViz, PredViz, SopViz } from './logic-adv';

/** The animated diagram for a lesson, or nothing if the lesson has none. */
export function LessonDiagram({ subject, id }: { subject: string; id: string }) {
  if (subject !== 'logic') return null;
  switch (id) {
    case 'prop': return <PropViz />;
    case 'conn': return <ConnViz />;
    case 'imp': return <ImpViz />;
    case 'bic': return <BicViz />;
    case 'cci': return <CciViz />;
    case 'tt': return <TtViz />;
    case 'taut': return <TautViz />;
    case 'laws': return <LawsViz />;
    case 'dig': return <DigViz />;
    case 'circ': return <CircViz />;
    case 'bool': return <BoolViz />;
    case 'sop': return <SopViz />;
    case 'km': return <KmapViz />;
    case 'pred': return <PredViz />;
    case 'infer': return <InferViz />;
    case 'adder': return <AdderViz />;
    default: return null;
  }
}
