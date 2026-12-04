import { useCallback, useReducer } from 'react';
import { Layout } from './components/Layout';
import { initialState } from './game/initialState';
import { SCENE_ACT, configFor, gameReducer, scenarioFor } from './game/reducer';
import { ACT1_SCENARIO } from './game/scenarios';
import type { GameState, SceneId, SessionAction } from './game/types';
import { Act1Debrief } from './scenes/Act1Debrief';
import { CascadeScene } from './scenes/CascadeScene';
import { DeveloperScene } from './scenes/DeveloperScene';
import { ExecutiveScene } from './scenes/ExecutiveScene';
import { Introduction } from './scenes/Introduction';
import { PhilosophyScene } from './scenes/PhilosophyScene';
import { ReflectionScene } from './scenes/ReflectionScene';
import { UserSession } from './scenes/UserSession';

export default function App({ initial = initialState }: { initial?: GameState }) {
  const [state, dispatch] = useReducer(gameReducer, initial);
  const goto = useCallback((from: SceneId, to: SceneId) => dispatch({ type: 'GOTO', from, to }), []);
  const session = useCallback(
    (act: 'act1' | 'act4') => (action: SessionAction) => dispatch({ type: 'SESSION', act, action }),
    [],
  );

  const scene = state.scene;
  const act = scene === 'philosophy' ? SCENE_ACT[state.philosophyReturn] : SCENE_ACT[scene];

  let content: React.ReactNode = null;
  switch (scene) {
    case 'intro':
      content = <Introduction onBegin={() => goto('intro', 'act1')} />;
      break;
    case 'act1':
    case 'act4': {
      const s = state[scene];
      if (s) {
        content = (
          <UserSession
            key={scene}
            act={scene}
            session={s}
            config={configFor(state, scene)}
            scenario={scenarioFor(scene)}
            dispatch={session(scene)}
            onContinue={() => goto(scene, scene === 'act1' ? 'act1-debrief' : 'reflection')}
            previous={scene === 'act4' ? state.act1Summary : null}
            previousScenario={ACT1_SCENARIO}
          />
        );
      }
      break;
    }
    case 'act1-debrief':
      if (state.act1Summary) content = <Act1Debrief summary={state.act1Summary} onContinue={() => goto('act1-debrief', 'act2')} />;
      break;
    case 'act2':
      if (state.act1Summary)
        content = (
          <DeveloperScene
            key={`dev-${state.runs}`}
            summary={state.act1Summary}
            developer={state.developer}
            onDesign={(design) => dispatch({ type: 'CHOOSE_DESIGN', design })}
            onCommunicate={(communication) => dispatch({ type: 'CHOOSE_COMMUNICATION', communication })}
            onContinue={() => goto('act2', 'act3')}
          />
        );
      break;
    case 'act3':
      if (state.act1Summary)
        content = (
          <ExecutiveScene
            summary={state.act1Summary}
            developer={state.developer}
            executive={state.executive}
            onPolicy={(policy) => dispatch({ type: 'CHOOSE_POLICY', policy })}
            onCriteria={(criteria) => dispatch({ type: 'CHOOSE_CRITERIA', criteria })}
            onContinue={() => goto('act3', 'act3-cascade')}
          />
        );
      break;
    case 'act3-cascade':
      if (state.act4Config && state.developer.design && state.executive.policy && state.executive.criteria)
        content = (
          <CascadeScene
            design={state.developer.design}
            policy={state.executive.policy}
            criteria={state.executive.criteria}
            config={state.act4Config}
            onContinue={() => goto('act3-cascade', 'act4')}
          />
        );
      break;
    case 'reflection':
      content = (
        <ReflectionScene
          state={state}
          onReplay={() => dispatch({ type: 'RESTART' })}
          onDifferentPath={() => dispatch({ type: 'EXPLORE_DIFFERENT_PATH' })}
          onPhilosophy={() => dispatch({ type: 'OPEN_PHILOSOPHY' })}
        />
      );
      break;
    case 'philosophy':
      content = (
        <PhilosophyScene
          onBack={() => dispatch({ type: 'CLOSE_PHILOSOPHY' })}
          backLabel={state.philosophyReturn === 'reflection' ? 'Back to the reflection' : 'Back'}
        />
      );
      break;
  }

  return (
    <Layout scene={scene} act={act} hasProgress={scene !== 'intro'} onRestart={() => dispatch({ type: 'RESTART' })}>
      {content}
    </Layout>
  );
}
