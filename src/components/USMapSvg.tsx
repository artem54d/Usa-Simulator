import { useMemo } from 'react';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import type { GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import statesAtlas from 'us-atlas/states-10m.json';
import { STATES_BY_FIPS } from '../data/states';
import type { MapMode, Party } from '../types/game';

interface StateShape {
  fips: string;
  d: string;
  cx: number;
  cy: number;
}

const SMALL_NORTHEAST = new Set(['09', '10', '11', '24', '25', '33', '34', '44', '50', '15']);

function getMarginFill(margin: number, mode: MapMode, playerParty: Party): string {
  if (mode === 'battleground') {
    const abs = Math.abs(margin);
    if (abs <= 2.2) return '#B0893B';
    if (abs <= 5.5) return margin >= 0 ? '#5D87BC' : '#C66D70';
    return '#DFDDD5';
  }

  if (mode === 'approval') {
    const playerMargin = playerParty === 'dem' ? margin : -margin;
    if (playerMargin >= 12) return '#1D5C3A';
    if (playerMargin >= 4) return '#4D8766';
    if (playerMargin >= -2.5) return '#B8A679';
    if (playerMargin >= -10) return '#C47775';
    return '#9A2B2E';
  }

  // Standard partisan projection
  if (margin >= 12) return '#1B4379';
  if (margin >= 5.5) return '#3367A6';
  if (margin >= 2.2) return '#6C95C7';
  if (margin > -2.2) return '#B59044';
  if (margin > -5.5) return '#CE7F81';
  if (margin > -12) return '#B24346';
  return '#8A2427';
}

interface USMapSvgProps {
  margins: Record<string, number>;
  mode?: MapMode;
  playerParty: Party;
  selectedFips?: string | null;
  hoveredFips?: string | null;
  revealedFips?: Set<string> | null;
  winnersOverride?: Record<string, Party>;
  onSelect?: (fips: string) => void;
  onHover?: (fips: string | null, e?: React.MouseEvent<SVGPathElement>) => void;
  interactive?: boolean;
}

export function USMapSvg({
  margins,
  mode = 'projection',
  playerParty,
  selectedFips = null,
  hoveredFips = null,
  revealedFips = null,
  winnersOverride,
  onSelect,
  onHover,
  interactive = true,
}: USMapSvgProps) {
  const shapes = useMemo<StateShape[]>(() => {
    const topology = statesAtlas as unknown as Topology<{ states: GeometryCollection }>;
    const geo = feature(topology, topology.objects.states);
    const projection = geoAlbersUsa().fitExtent(
      [
        [14, 14],
        [946, 586],
      ],
      geo as unknown as GeoPermissibleObjects
    );
    const pathGen = geoPath(projection);

    const list: StateShape[] = [];
    for (const f of geo.features) {
      const fips = String(f.id ?? '').padStart(2, '0');
      if (!STATES_BY_FIPS[fips]) continue;
      const d = pathGen(f as unknown as GeoPermissibleObjects);
      if (!d) continue;
      const [cx, cy] = pathGen.centroid(f as unknown as GeoPermissibleObjects);
      list.push({ fips, d, cx, cy });
    }
    return list;
  }, []);

  return (
    <svg
      viewBox="0 0 960 600"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Интерактивная карта штатов США"
    >
      <g>
        {shapes.map((shape) => {
          const info = STATES_BY_FIPS[shape.fips];
          const isSelected = selectedFips === shape.fips;
          const isHovered = hoveredFips === shape.fips;
          const isUnrevealed = revealedFips !== null && !revealedFips.has(shape.fips);

          let fill = '#E2DFD7';
          if (!isUnrevealed) {
            if (winnersOverride && winnersOverride[shape.fips]) {
              const m = Math.abs(margins[shape.fips] ?? 5);
              const w = winnersOverride[shape.fips];
              fill =
                w === 'dem'
                  ? m >= 7
                    ? '#1B4379'
                    : '#3A70B0'
                  : m >= 7
                    ? '#8F2629'
                    : '#BC4C4F';
            } else {
              fill = getMarginFill(margins[shape.fips] ?? info.baseLean, mode, playerParty);
            }
          }

          return (
            <path
              key={shape.fips}
              d={shape.d}
              fill={fill}
              stroke={isSelected ? '#141820' : '#F5F4F0'}
              strokeWidth={isSelected ? 2.4 : isHovered ? 1.6 : 0.9}
              className={`transition-[fill,opacity] duration-200 ${
                interactive ? 'cursor-pointer' : ''
              }`}
              style={{ opacity: isHovered && !isSelected ? 0.88 : 1 }}
              onClick={interactive && onSelect ? () => onSelect(shape.fips) : undefined}
              onMouseEnter={interactive && onHover ? (e) => onHover(shape.fips, e) : undefined}
              onMouseMove={interactive && onHover ? (e) => onHover(shape.fips, e) : undefined}
              onMouseLeave={interactive && onHover ? () => onHover(null) : undefined}
            />
          );
        })}
      </g>

      <g className="pointer-events-none">
        {shapes.map((shape) => {
          const info = STATES_BY_FIPS[shape.fips];
          if (SMALL_NORTHEAST.has(shape.fips) || !Number.isFinite(shape.cx) || !Number.isFinite(shape.cy)) {
            return null;
          }
          const isUnrevealed = revealedFips !== null && !revealedFips.has(shape.fips);
          const margin = margins[shape.fips] ?? info.baseLean;
          const isMutedBg =
            isUnrevealed || (mode === 'battleground' && Math.abs(margin) > 5.5);

          return (
            <text
              key={`lbl-${shape.fips}`}
              x={shape.cx}
              y={shape.cy + 3}
              textAnchor="middle"
              className="font-mono text-[10px] font-medium"
              fill={isMutedBg ? '#4A5260' : '#FFFFFF'}
              style={{ textShadow: isMutedBg ? 'none' : '0 1px 2px rgba(0,0,0,0.45)' }}
            >
              {info.code}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
