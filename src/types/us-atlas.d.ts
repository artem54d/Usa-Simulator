declare module 'us-atlas/states-10m.json' {
  const topology: {
    type: 'Topology';
    objects: {
      states: {
        type: 'GeometryCollection';
        geometries: Array<{
          type: string;
          id?: string | number;
          properties?: { name?: string };
          arcs?: unknown;
        }>;
      };
      nation?: unknown;
    };
    arcs: unknown[];
    transform?: {
      scale: [number, number];
      translate: [number, number];
    };
  };
  export default topology;
}
