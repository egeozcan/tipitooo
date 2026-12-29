// The rooster on the wagon's left post: first with two clean cheeks, later begging for all the jam there is.
import { Sleeper } from './sleeper.js';

export function createPost(world) {
  const { kit, sound, glide, L } = world;
  const sprite = kit.stage.add('<g class="b"></g><g class="h"></g>');
  const at = { x: -260, y: L.post.y, over: 0 };
  const bird = new Sleeper(world, {
    who: 'rooster', onPost: true, place: { x: 0, y: 0 }, scale: L.post.scale,
    mount: { base: () => ({ x: at.x, y: at.y - at.over }), body: sprite.find('.b'), head: sprite.find('.h') },
  });
  const post = { bird, at, sprite, here: false };

  post.jump = async (to, ms = 460, height = 130) => {
    const from = { x: at.x, y: at.y };
    bird.squashV = 8;
    await kit.tween(ms, k => { at.x = from.x + (to.x - from.x) * k; at.y = from.y + (to.y - from.y) * k; at.over = Math.sin(Math.PI * k) * height; }, 'linear');
    at.over = 0;
    bird.squashV = 11;
  };
  post.arrive = async () => {
    kit.sfx('whoosh', { vol: 0.25 });
    await post.jump({ x: L.post.x, y: L.post.y });
    post.here = true;
    kit.sfx('thud', { vol: 0.3 });
    world.wagon.kick(2.5, -1);
  };
  post.leave = async () => {
    post.here = false;
    kit.sfx('whoosh', { vol: 0.25 });
    await post.jump({ x: -420, y: L.post.y + 60 }, 520);
    post.remove();
  };
  // Turns one cheek to the child, then the other.
  post.showCheeks = async () => {
    for (const side of [-1, 1]) {
      glide(bird, { lean: side * 13 }, 170, 'back');
      bird.dimple(420);
      await kit.wait(330);
    }
    glide(bird, { lean: 0 }, 200);
  };
  post.beg = () => { sound.voice('ak'); bird.squashV = 8; bird.setMood('eager'); bird.cheek = -1; kit.after(500, () => { if (!world.kisser.pendingFor(bird)) bird.cheek = 0; }); };
  post.step = (dt, t) => { bird.step(dt, t); sprite.set({ x: at.x, y: at.y - at.over }); };
  post.relayout = () => { bird.scale = L.post.scale; if (post.here) { at.x = L.post.x; at.y = L.post.y; } };
  post.near = p => Math.hypot(p.x - at.x, p.y - at.y - 40) < 118;
  post.remove = () => { post.gone = true; sprite.remove(); if (world.post === post) world.post = null; };
  return post;
}
