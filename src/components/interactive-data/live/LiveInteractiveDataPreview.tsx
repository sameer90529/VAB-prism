import { useCallback, useState } from 'react';
import type { ComponentItem, CustomizationState } from '../../../types/component';
import { AnimatedDataCards } from './AnimatedDataCards';
import {
  AnimatedNumberCounter,
  type LiveControlHandle,
} from './AnimatedNumberCounter';
import { AnimatedStatistics } from './AnimatedStatistics';
import { CircularProgressIndicator } from './CircularProgressIndicator';
import { CountingNumberAnimation } from './CountingNumberAnimation';
import { DataRevealAnimation } from './DataRevealAnimation';
import { InteractiveBarChart } from './InteractiveBarChart';
import { LinearProgressBar } from './LinearProgressBar';
import { LiveUpdatingDataDisplay } from './LiveUpdatingDataDisplay';
import { NumberTicker } from './NumberTicker';
import { PercentageCounter } from './PercentageCounter';
import { PlaybackToolbar } from './PlaybackToolbar';
import { ProgressRingAnimation } from './ProgressRingAnimation';

interface LiveInteractiveDataPreviewProps {
  component: ComponentItem;
  settings: CustomizationState;
  onResetSettings: () => void;
}

export function LiveInteractiveDataPreview({
  component,
  settings,
  onResetSettings,
}: LiveInteractiveDataPreviewProps) {
  const [controller, setController] = useState<LiveControlHandle | null>(null);

  const handleControllerReady = useCallback((handle: LiveControlHandle) => {
    setController(handle);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="prism-preview-grid relative flex min-h-[300px] flex-1 items-center justify-center p-6 sm:min-h-[360px] sm:p-8">
        {component.previewKind === 'counter' && (
          <AnimatedNumberCounter
            startValue={settings.startValue ?? 0}
            targetValue={settings.targetValue ?? 10000}
            decimals={settings.decimals ?? 0}
            useGrouping={settings.useGrouping ?? true}
            prefix={settings.prefix ?? ''}
            suffix={settings.suffix ?? ''}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            backgroundColor={settings.backgroundColor}
            fontSize={settings.fontSize ?? 48}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'counting' && (
          <CountingNumberAnimation
            startValue={settings.startValue ?? 0}
            targetValue={settings.targetValue ?? 500}
            step={settings.step ?? 25}
            intervalMs={settings.intervalMs ?? 90}
            direction={settings.direction ?? 'up'}
            decimals={settings.decimals ?? 0}
            useGrouping={settings.useGrouping ?? true}
            prefix={settings.prefix ?? ''}
            suffix={settings.suffix ?? ''}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            backgroundColor={settings.backgroundColor}
            fontSize={settings.fontSize ?? 36}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'percentage' && (
          <PercentageCounter
            percentage={settings.percentage ?? 85}
            decimals={settings.decimals ?? 0}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            trackColor={settings.trackColor}
            backgroundColor={settings.backgroundColor}
            fontSize={settings.fontSize ?? 52}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'circular-progress' && (
          <CircularProgressIndicator
            percentage={settings.percentage ?? 78}
            decimals={settings.decimals ?? 0}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            trackColor={settings.trackColor ?? '#e2e5ec'}
            componentSize={settings.componentSize ?? 180}
            strokeWidth={settings.strokeWidth ?? 12}
            strokeCap={settings.strokeCap ?? 'round'}
            showPercentage={settings.showPercentage ?? true}
            centerText={settings.centerText ?? 'Completed'}
            fontSize={settings.fontSize ?? 34}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'linear-progress' && (
          <LinearProgressBar
            percentage={settings.percentage ?? 72}
            decimals={settings.decimals ?? 0}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            trackColor={settings.trackColor ?? '#e2e5ec'}
            barHeight={settings.barHeight ?? 14}
            barStyle={settings.barStyle ?? 'rounded'}
            showPercentage={settings.showPercentage ?? true}
            title={settings.title ?? 'Deployment Progress'}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'statistics' && (
          <AnimatedStatistics
            items={settings.statItems ?? []}
            columns={settings.columns ?? 3}
            durationMs={settings.speedMs}
            staggerMs={settings.staggerMs ?? 140}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            fontSize={settings.fontSize ?? 28}
            showLabels={settings.showLabels ?? true}
            useGrouping={settings.useGrouping ?? true}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'ticker' && (
          <NumberTicker
            targetValue={settings.targetValue ?? 14829}
            decimals={settings.decimals ?? 0}
            useGrouping={settings.useGrouping ?? true}
            prefix={settings.prefix ?? '$'}
            suffix={settings.suffix ?? ''}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutExpo'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            fontSize={settings.fontSize ?? 48}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'reveal' && (
          <DataRevealAnimation
            items={settings.statItems ?? []}
            revealDirection={settings.revealDirection ?? 'up'}
            durationMs={settings.speedMs}
            staggerMs={settings.staggerMs ?? 150}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            showLabels={settings.showLabels ?? true}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'bar-chart' && (
          <InteractiveBarChart
            data={settings.barData ?? []}
            orientation={settings.chartOrientation ?? 'vertical'}
            maxValue={settings.maxValue ?? 100}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            showValues={settings.showValues ?? true}
            showLabels={settings.showLabels ?? true}
            showGrid={settings.showGrid ?? true}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'data-cards' && (
          <AnimatedDataCards
            cards={settings.cardItems ?? []}
            columns={settings.columns ?? 2}
            durationMs={settings.speedMs}
            easing={settings.easing ?? 'easeOutCubic'}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            strokeWidth={settings.strokeWidth ?? 2}
            showAreaFill={settings.showAreaFill ?? true}
            showPoints={settings.showPoints ?? true}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'progress-ring' && (
          <ProgressRingAnimation
            rings={settings.ringData ?? []}
            componentSize={settings.componentSize ?? 200}
            strokeWidth={settings.strokeWidth ?? 12}
            strokeCap={settings.strokeCap ?? 'round'}
            trackColor={settings.trackColor ?? '#e2e5ec'}
            durationMs={settings.speedMs}
            staggerMs={settings.staggerMs ?? 140}
            easing={settings.easing ?? 'easeOutCubic'}
            showLabels={settings.showLabels ?? true}
            centerText={settings.centerText ?? 'Avg Goal'}
            onControllerReady={handleControllerReady}
          />
        )}

        {component.previewKind === 'live-display' && (
          <LiveUpdatingDataDisplay
            title={settings.title ?? 'Live Requests'}
            unitLabel={settings.unitLabel ?? 'req/s'}
            baselineValue={settings.baselineValue ?? 1248}
            variance={settings.variance ?? 85}
            intervalMs={settings.intervalMs ?? 900}
            primaryColor={settings.primaryColor}
            secondaryColor={settings.secondaryColor}
            showAreaFill={settings.showAreaFill ?? true}
            showPoints={settings.showPoints ?? true}
            onControllerReady={handleControllerReady}
          />
        )}
      </div>

      <PlaybackToolbar controller={controller} onResetAll={onResetSettings} />
    </div>
  );
}
