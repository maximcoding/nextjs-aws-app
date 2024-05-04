import React from 'react';
import renderer from 'react-test-renderer';

import DotList from './Dots';

describe('DotList component', () => {
  it('renders correctly with empty props', () => {
    const tree = renderer.create(<DotList lines={[]} />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('renders correctly with a single line of text', () => {
    const tree = renderer.create(<DotList lines={['Hello World']} />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('renders correctly with multiple lines of text', () => {
    const tree = renderer
      .create(<DotList lines={['Line 1', 'Line 2', 'Line 3']} />)
      .toJSON();
    expect(tree).toMatchSnapshot();
  });
});
