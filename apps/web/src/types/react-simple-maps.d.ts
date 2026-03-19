declare module 'react-simple-maps' {
  import * as React from 'react';

  export interface Geography {
    rsmKey: string;
    id: string;
    properties: Record<string, unknown>;
    geometry: unknown;
  }

  interface GeographiesChildProps {
    geographies: Geography[];
    outline: Geography;
    borders: Geography;
  }

  interface GeographyStyle {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    outline?: string;
    cursor?: string;
  }

  interface GeographyStyleObject {
    default?: GeographyStyle;
    hover?: GeographyStyle;
    pressed?: GeographyStyle;
  }

  export const ComposableMap: React.FC<{
    projection?: string;
    projectionConfig?: Record<string, unknown>;
    width?: number;
    height?: number;
    style?: React.CSSProperties;
    children?: React.ReactNode;
  }>;

  export const Geographies: React.FC<{
    geography: string | object;
    children: (props: GeographiesChildProps) => React.ReactNode;
  }>;

  export const Geography: React.FC<{
    geography: Geography;
    onClick?: (geo: Geography, evt: React.MouseEvent) => void;
    style?: GeographyStyleObject;
    onMouseEnter?: (evt: React.MouseEvent) => void;
    onMouseLeave?: (evt: React.MouseEvent) => void;
  }>;
}
