import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Board } from '../../components/Board';
import { useWordMoleGame } from '../../hooks/useWordMoleGame';

export default function TabOneScreen() {
  const {
    gameState,
    timeLeft,
    gameDuration,
    level,
    targetScore,
    grid,
    selectedPath,
    currentWord,
    score,
    foundWords,
    startSelection,
    updateSelection,
    endSelection,
    submitWord,
    startGame,
    nextLevel,
    quitToMenu,
  } = useWordMoleGame();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (gameState === 'menu') {
    return (
      <View style={styles.container}>
        <Text style={styles.titleText}>WORD MOLE</Text>
        <Text style={styles.subtitleText}>Find words by linking tiles!</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => startGame(1)}>
          <Text style={styles.actionButtonText}>Play 1 Minute</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => startGame(3)}>
          <Text style={styles.actionButtonText}>Play 3 Minutes</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <Text style={styles.scoreText}>Lvl {level} : {score}/{targetScore}</Text>
          <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
        </View>
        <Text style={styles.wordText}>{currentWord || ' '}</Text>
      </View>

      <Board 
        grid={grid} 
        selectedPath={selectedPath} 
        startSelection={startSelection}
        updateSelection={updateSelection}
        endSelection={endSelection}
      />

      <TouchableOpacity 
        style={[styles.submitButton, selectedPath.length < 3 && styles.submitButtonDisabled]} 
        onPress={submitWord}
        disabled={selectedPath.length < 3}
        activeOpacity={0.7}
      >
        <Text style={[styles.submitButtonText, selectedPath.length < 3 && styles.submitButtonTextDisabled]}>Enter</Text>
      </TouchableOpacity>

      {(gameState === 'level_complete' || gameState === 'gameover') && (
        <View style={styles.overlay}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>
              {gameState === 'level_complete' ? 'SUCCESS' : 'FAILED'}
            </Text>
            <Text style={styles.dialogSubtitle}>
              {gameState === 'level_complete' ? `Level ${level} Passed!` : `Failed at Level ${level}`}
            </Text>
            
            <View style={styles.foundWordsContainer}>
              <Text style={styles.foundWordsTitle}>Words Found:</Text>
              <Text style={styles.foundWordsList}>
                {foundWords.length > 0 ? foundWords.join(', ') : 'None'}
              </Text>
            </View>

            {gameState === 'level_complete' ? (
              <TouchableOpacity style={styles.actionButton} onPress={nextLevel}>
                <Text style={styles.actionButtonText}>Start Level {level + 1}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.actionButton} onPress={() => startGame(gameDuration)}>
                <Text style={styles.actionButtonText}>Restart</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]} onPress={quitToMenu}>
              <Text style={styles.actionButtonText}>Main Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#12121A',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    marginBottom: 10,
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00E5FF',
  },
  timeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF1744',
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ECEFF1',
    minHeight: 40,
  },
  submitButton: {
    marginTop: 40,
    backgroundColor: '#00E5FF',
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 24,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#2A2A35',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#12121A',
  },
  submitButtonTextDisabled: {
    color: '#6e6e80',
  },
  titleText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#00E5FF',
    marginBottom: 10,
  },
  subtitleText: {
    fontSize: 24,
    fontWeight: '500',
    color: '#ECEFF1',
    marginBottom: 40,
  },
  actionButton: {
    backgroundColor: '#00E5FF',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginBottom: 20,
    width: 250,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#ECEFF1',
  },
  actionButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#12121A',
  },
  foundWordsContainer: {
    marginVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    maxHeight: 180,
  },
  foundWordsTitle: {
    color: '#ECEFF1',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  foundWordsList: {
    color: '#A0AAB2',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  dialogBox: {
    backgroundColor: '#1E1E24',
    padding: 20,
    borderRadius: 14,
    alignItems: 'center',
    width: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 20,
    borderWidth: 1,
    borderColor: '#3a3a48',
  },
  dialogTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: '#00E5FF',
    marginBottom: 8,
  },
  dialogSubtitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#ECEFF1',
    marginBottom: 10,
  },
});
