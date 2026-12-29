import { NestFactory } from '@nestjs/core';
import { AppModule } from '../dist/app.module.js';
import { io } from 'socket.io-client';

const TEST_PORT = 3108;

function emitAsync(socket, event, payload) {
  return new Promise((resolve) => {
    socket.emit(event, payload, resolve);
  });
}

async function runTest() {
  console.log(`🚀 Starting NestJS Caro 15x15 verification server on port ${TEST_PORT}...`);
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(TEST_PORT);

  const player1 = io(`http://localhost:${TEST_PORT}`, { transports: ['websocket'] });
  const player2 = io(`http://localhost:${TEST_PORT}`, { transports: ['websocket'] });

  try {
    await Promise.all([
      new Promise((res) => player1.on('connect', res)),
      new Promise((res) => player2.on('connect', res)),
    ]);
    console.log('✅ Connected Player 1 (Carrot X) and Player 2 (Berry Bow O)');

    // 1. Verify Caro engine is registered in GameRegistryService
    const listRes = await emitAsync(player1, 'game:list', {});
    const caroInfo = listRes?.data?.find((g) => g.type === 'caro');
    if (!listRes?.success || !caroInfo) {
      throw new Error(`Caro engine missing from game:list: ${JSON.stringify(listRes)}`);
    }
    console.log('✅ Caro 15x15 engine registered:', JSON.stringify(caroInfo));

    // 2. Host creates a 2-player Caro room and performs idempotent room:join + room:sync
    const createRes = await emitAsync(player1, 'room:create', {
      playerName: 'CarrotHost',
      avatarId: 'bunny-carrot',
      maxPlayers: 2,
    });
    if (!createRes?.success || !createRes.data?.code) {
      throw new Error(`Failed to create room: ${JSON.stringify(createRes)}`);
    }
    const roomCode = createRes.data.code;

    const reJoinRes = await emitAsync(player1, 'room:join', {
      roomCode,
      playerName: 'CarrotHost',
      avatarId: 'bunny-carrot',
    });
    if (!reJoinRes?.success || !reJoinRes.data?.players?.[0]?.isHost) {
      throw new Error(`Idempotent room:join broke host state: ${JSON.stringify(reJoinRes)}`);
    }

    const syncRes = await emitAsync(player1, 'room:sync', { roomCode });
    if (!syncRes?.success || syncRes.data?.code !== roomCode) {
      throw new Error(`room:sync failed: ${JSON.stringify(syncRes)}`);
    }
    console.log(`✅ Room ${roomCode} created and idempotent host sync verified`);

    // 3. Player 2 joins and Host starts Caro match
    const joinRes = await emitAsync(player2, 'room:join', {
      roomCode,
      playerName: 'BerryGuest',
      avatarId: 'bunny-bow',
    });
    if (!joinRes?.success || joinRes.data?.players?.length !== 2) {
      throw new Error(`Player 2 failed to join: ${JSON.stringify(joinRes)}`);
    }

    const startedOnP2 = new Promise((res) => player2.once('game:started', res));
    const startRes = await emitAsync(player1, 'game:start', {
      gameType: 'caro',
      config: { roundNumber: 1, turnDurationSec: 30 },
    });
    const startedEvent = await startedOnP2;

    if (!startRes?.success || startedEvent?.data?.state?.boardSize !== 15) {
      throw new Error(`Failed to start Caro 15x15: ${JSON.stringify(startRes)}`);
    }
    console.log('✅ Caro 15x15 match initialized (15x15 board, X turn)');

    // 4. Reject out-of-turn move from Player 2
    const wrongTurnRes = await emitAsync(player2, 'game:action', {
      actionType: 'PLACE_STONE',
      payload: { row: 7, col: 7 },
    });
    if (wrongTurnRes?.success || wrongTurnRes?.error?.code !== 'not_your_turn') {
      throw new Error(`Expected not_your_turn, got: ${JSON.stringify(wrongTurnRes)}`);
    }
    console.log('✅ Out-of-turn guard verified (not_your_turn)');

    // 5. Play a 5-in-a-row sequence for Player 1 (row 7, cols 5..9) vs Player 2 (row 8, cols 5..8)
    for (let offset = 0; offset < 4; offset += 1) {
      const p1Move = await emitAsync(player1, 'game:action', {
        actionType: 'PLACE_STONE',
        payload: { row: 7, col: 5 + offset },
      });
      if (!p1Move?.success || p1Move.code !== 'caro_move_success') {
        throw new Error(`P1 move ${offset} failed: ${JSON.stringify(p1Move)}`);
      }

      // Verify occupied cell rejection on the first move
      if (offset === 0) {
        const occupiedRes = await emitAsync(player2, 'game:action', {
          actionType: 'PLACE_STONE',
          payload: { row: 7, col: 5 },
        });
        if (occupiedRes?.success || occupiedRes?.error?.code !== 'invalid_move') {
          throw new Error(`Expected invalid_move on occupied cell: ${JSON.stringify(occupiedRes)}`);
        }
      }

      const p2Move = await emitAsync(player2, 'game:action', {
        actionType: 'PLACE_STONE',
        payload: { row: 8, col: 5 + offset },
      });
      if (!p2Move?.success || p2Move.code !== 'caro_move_success') {
        throw new Error(`P2 move ${offset} failed: ${JSON.stringify(p2Move)}`);
      }
    }

    // Winning 5th stone by Player 1 at (7, 9)
    const gameOverPromise = new Promise((res) => player2.once('game:over', res));
    const winMove = await emitAsync(player1, 'game:action', {
      actionType: 'PLACE_STONE',
      payload: { row: 7, col: 9 },
    });
    const gameOverEvent = await gameOverPromise;

    if (
      !winMove?.success ||
      winMove.code !== 'caro_win' ||
      !winMove.isGameOver ||
      gameOverEvent?.data?.winningDetails?.winningLine?.length !== 5
    ) {
      throw new Error(`Winning move verification failed: ${JSON.stringify({ winMove, gameOverEvent })}`);
    }

    console.log(
      '✅ 5-in-a-row win verified with exact winningLine:',
      JSON.stringify(gameOverEvent.data.winningDetails.winningLine),
    );
    console.log('🎉 ALL CARO 15x15 ENGINE & REALTIME MULTIPLAYER TESTS PASSED!');
  } finally {
    player1.disconnect();
    player2.disconnect();
    await new Promise((res) => setTimeout(res, 180));
    await app.close();
  }
}

runTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Caro flow test failed:', err);
    process.exit(1);
  });
