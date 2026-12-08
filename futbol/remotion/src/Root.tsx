import React from 'react';
import { Composition, staticFile } from 'remotion';
import { Bolum } from './Bolum';
const meta = async ({ props }) => {
  const data = await (await fetch(staticFile(`${props.ep}/ep.json`))).json();
  return { durationInFrames: Math.ceil(data.dur * 30), props: { ...props, data } };
};
export const Root: React.FC = () => (<>
  <Composition id="Bolum" component={Bolum} width={1920} height={1080} fps={30} durationInFrames={300}
    defaultProps={{ ep: 'ts_jab', data: null, vertical: false }} calculateMetadata={meta} />
  <Composition id="Dikey" component={Bolum} width={1080} height={1920} fps={30} durationInFrames={300}
    defaultProps={{ ep: 'ts_jab', data: null, vertical: true }} calculateMetadata={meta} />
</>);
