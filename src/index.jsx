import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Video} from './Video';
import t from './timing.json';
registerRoot(() => <Composition id="Short" component={Video} width={1080} height={1920} fps={t.fps} durationInFrames={Math.ceil(t.total * t.fps)} />);
