import { Location } from '../types/common';

const joinLocation = ({ street, city, state, country }: Location) =>
  [street, city, state, country]
    .filter((locationComponent) => Boolean(locationComponent))
    .join(', ');

export default joinLocation;
