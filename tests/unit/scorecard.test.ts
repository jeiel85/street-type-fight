import { describe, expect, it } from 'vitest';
import { GAME_URL, cardShareData, rankTitle, shareText, type ScoreCardData } from '../../src/ui/scorecard';

describe('점수 카드', () => {
  it('전투 타속 구간마다 칭호가 정해진다', () => {
    expect(rankTitle(0)).toBe('구경꾼');
    expect(rankTitle(99.9)).toBe('구경꾼');
    expect(rankTitle(100)).toBe('동네 새내기');
    expect(rankTitle(299)).toBe('골목 주먹');
    expect(rankTitle(300)).toBe('장터 싸움꾼');
    expect(rankTitle(450)).toBe('마을 대장');
    expect(rankTitle(599)).toBe('고을 영웅');
    expect(rankTitle(900)).toBe('전설의 타자왕');
  });

  it('공유 문구에 타속·칭호·결과·주소가 들어간다', () => {
    const d: ScoreCardData = {
      won: true,
      winner: 'blue',
      score: { blue: 15, red: 9 },
      kpm: 342.4,
      accuracy: 0.968,
      stats: { correct: 0, wrong: 0, kos: 5, deaths: 2, blocks: 4, parries: 3, hitsTaken: 0, damageDealt: 0, maxCombo: 40 },
    };
    const text = shareText(d);
    expect(text).toContain('342타');
    expect(text).toContain('「장터 싸움꾼」');
    expect(text).toContain('96.8%');
    expect(text).toContain('5KO로 승리');
    expect(text).toContain(GAME_URL);
  });
});

describe('점수 카드 공유 데이터', () => {
  const file = new File(['png'], 'card.png', { type: 'image/png' });

  it('파일·글·링크 조합이 되면 그대로 넘긴다', () => {
    const d = cardShareData(file, '글', GAME_URL, () => true);
    expect(d).toEqual({ files: [file], text: '글', url: GAME_URL });
  });

  it('조합을 거부하는 플랫폼에서는 파일만 넘긴다', () => {
    const canShare = (d: ShareData) => !(d.text || d.url);
    expect(cardShareData(file, '글', GAME_URL, canShare)).toEqual({ files: [file] });
  });

  it('canShare가 없거나 판별 중 오류가 나면 원래 조합을 넘긴다', () => {
    expect(cardShareData(file, '글', GAME_URL)).toEqual({ files: [file], text: '글', url: GAME_URL });
    const throws = () => { throw new TypeError('x'); };
    expect(cardShareData(file, '글', GAME_URL, throws)).toEqual({ files: [file], text: '글', url: GAME_URL });
  });
});
