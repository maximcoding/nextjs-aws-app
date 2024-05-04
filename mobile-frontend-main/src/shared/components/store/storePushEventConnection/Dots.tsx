import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MAIN_BLUE } from '../../../../styles/colors';

type LineProps = {
  text: string;
  index: number;
  length: number;
};

const Line = ({ text, index, length }: LineProps) => (
  <View style={styles.item}>
    <View style={styles.dot}>
      {index < length - 1 && (
        <View style={styles.line}>
          <View style={styles.lineInner} />
        </View>
      )}
    </View>
    <Text style={styles.text}>{text}</Text>
  </View>
);

type DotListProps = {
  lines: string[];
};

const DotList = ({ lines }: DotListProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {lines.map((line, index, arr) => (
          <Line key={line} index={index} length={arr.length} text={line} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  row: {
    alignItems: 'flex-start',
  },
  rightCol: {
    alignItems: 'flex-start',
    marginLeft: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  dot: {
    width: 25,
    height: 25,
    borderRadius: 50,
    backgroundColor: MAIN_BLUE,
    marginRight: 10,
    position: 'relative',
    marginBottom: 40,
  },
  text: {
    fontSize: 14,
    fontFamily: 'Poppins-Light',
    marginBottom: 40,
  },
  line: {
    position: 'absolute',
    left: '50%',
    top: '100%',
    width: 10,
    height: '50%',
    alignItems: 'center',
    transform: [{ translateX: -5 }],
  },
  lineInner: {
    width: 2,
    height: '500%',
    backgroundColor: MAIN_BLUE,
    zIndex: 2,
  },
});

export default DotList;
