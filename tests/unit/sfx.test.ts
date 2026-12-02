import { describe, expect, it, vi } from 'vitest';
import { Sfx } from '../../src/audio/sfx';

/** resume()만 보는 AudioContext 대역 */
function withContext(state: string) {
  const sfx = new Sfx();
  const ctx = { state, resume: vi.fn(() => Promise.resolve()) };
  (sfx as unknown as { ctx: typeof ctx }).ctx = ctx;
  return { sfx, ctx };
}

describe('효과음 컨텍스트 깨우기', () => {
  it('suspended·interrupted로 남은 컨텍스트는 입력마다 다시 깨운다', () => {
    for (const state of ['suspended', 'interrupted']) {
      const { sfx, ctx } = withContext(state);
      sfx.resume();
      sfx.resume();
      expect(ctx.resume).toHaveBeenCalledTimes(2);
    }
  });

  it('이미 돌고 있거나 닫힌 컨텍스트, 아직 만들지 않은 경우는 건드리지 않는다', () => {
    for (const state of ['running', 'closed']) {
      const { sfx, ctx } = withContext(state);
      sfx.resume();
      expect(ctx.resume).not.toHaveBeenCalled();
    }
    expect(() => new Sfx().resume()).not.toThrow();
  });

  it('깨우기가 거부돼도 예외를 밖으로 던지지 않는다(다음 입력에서 다시 시도)', async () => {
    const { sfx, ctx } = withContext('suspended');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    ctx.resume.mockImplementation(() => Promise.reject(new Error('not allowed')));
    sfx.resume();
    await Promise.resolve();
    await Promise.resolve();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
