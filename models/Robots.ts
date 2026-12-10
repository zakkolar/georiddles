export interface Robot {
  key: string;
  /** Name used in worksheet text, e.g. "Start Root here" */
  name: string;
  /** Top-down image, facing up, with the marker at the centre of the image */
  image: string;
}

export const ROBOTS: Robot[] = [
  {key: 'root', name: 'Root', image: '/robots/root.svg'},
];

export const DEFAULT_ROBOT_KEY = ROBOTS[0].key;

export function robotFor(key: string): Robot {
  return ROBOTS.find(robot => robot.key === key) || ROBOTS[0];
}
