import React, { useEffect, useRef } from 'react';
import { GestureResponderEvent, PanResponder, StyleSheet, View } from 'react-native';
import { TileData } from '../hooks/useWordMoleGame';
import { Tile } from './Tile';

interface BoardProps {
  grid: (TileData | null)[][];
  selectedPath: { r: number; c: number }[];
  startSelection: (r: number, c: number) => void;
  updateSelection: (r: number, c: number) => void;
  endSelection: () => void;
}

const TILE_SIZE = 56; // 48 (width) + 4 + 4 (margin)

export const Board: React.FC<BoardProps> = ({
  grid,
  selectedPath,
  startSelection,
  updateSelection,
  endSelection,
}) => {
  const containerRef = useRef<View>(null);
  const boardOffsetRef = useRef({ x: 0, y: 0 });
  const propsRef = useRef({ grid, startSelection, updateSelection, endSelection });

  useEffect(() => {
    propsRef.current = { grid, startSelection, updateSelection, endSelection };
  }, [grid, startSelection, updateSelection, endSelection]);

  const getCellFromEvent = (evt: GestureResponderEvent) => {
    // using pageX/pageY since PanResponder provides absolute coordinates
    const x = evt.nativeEvent.pageX - boardOffsetRef.current.x;
    const y = evt.nativeEvent.pageY - boardOffsetRef.current.y;

    // Adjust for the 8px padding on the container
    const c = Math.floor((x - 8) / TILE_SIZE);
    const r = Math.floor((y - 8) / TILE_SIZE);

    const currentGrid = propsRef.current.grid;
    if (currentGrid && currentGrid.length > 0 && r >= 0 && r < currentGrid.length && c >= 0 && c < currentGrid[0].length) {
      return { r, c };
    }
    return null;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const cell = getCellFromEvent(evt);
        if (cell) propsRef.current.startSelection(cell.r, cell.c);
      },
      onPanResponderMove: (evt) => {
        const cell = getCellFromEvent(evt);
        if (cell) propsRef.current.updateSelection(cell.r, cell.c);
      },
      onPanResponderRelease: () => {
        propsRef.current.endSelection();
      },
      onPanResponderTerminate: () => {
        propsRef.current.endSelection();
      }
    })
  ).current;

  return (
    <View
      style={styles.container}
      {...panResponder.panHandlers}
      ref={containerRef}
      onLayout={() => {
        // Measure absolute position on screen so pageX/pageY math works
        if (containerRef.current) {
          containerRef.current.measure((fx, fy, width, height, px, py) => {
            boardOffsetRef.current = { x: px || 0, y: py || 0 };
          });
        }
      }}
    >
      {grid.map((row, r) => (
        <View key={`row-${r}`} style={styles.row}>
          {row.map((tileData, c) => {
            const isSelected = selectedPath.some(p => p.r === r && p.c === c);
            return tileData ? (
              <Tile key={tileData.id} char={tileData.char} isSelected={isSelected} bonus={tileData.bonus} isHole={tileData.isHole} />
            ) : (
              <View key={`empty-${r}-${c}`} style={styles.emptyTile} />
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E1E24',
    padding: 8,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  emptyTile: {
    width: 48,
    height: 48,
    margin: 4,
    backgroundColor: 'transparent',
  }
});
