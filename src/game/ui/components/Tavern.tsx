import { GameCanvas } from '../../render/GameCanvas';
import { createDiceFromFaces } from '../../core/turnMachine';

const menuCandles = [
  [451, 191, 21],
  [557, 137, 29],
  [590, 192, 24],
];
const candles = [
  [204, 196, 14],
  [241, 141, 22],
  [272, 166, 15],
  [360, 128, 12],
  [460, 139, 14],
  [475, 142, 10],
  [614, 152, 23],
  [605, 205, 15],
];
// Pixel coordinates on the 956 x 478 reference render from the phone camera.
const phoneCandles = [
  [100, 222, 25],
  [171, 157, 31],
  [250, 118, 22],
  [405, 85, 16],
  [589, 104, 19],
  [614, 110, 15],
  [881, 184, 39],
  [858, 243, 20],
];
// Flame anchors on the 390 × 780 portrait projection.
const portraitCandles = [
  [123, 162, 28],
  [129, 149, 14],
  [117, 224, 19],
  [281, 178, 31],
  [297, 168, 17],
];
const showcase = createDiceFromFaces([3, 1, 5]);

export function Tavern({
  menu = false,
  level = 0,
  phone = false,
  portrait = false,
}: {
  portrait?: boolean;
  phone?: boolean;
  menu?: boolean;
  level?: number;
}) {
  const width = portrait ? 390 : phone ? 956 : 800;
  const height = portrait ? 780 : menu ? 400 : phone ? 478 : 450;
  return (
    <div aria-hidden="true" className={menu ? 'plate lobby' : 'plate table-art'}>
      {(menu ? menuCandles : portrait ? portraitCandles : phone ? phoneCandles : candles).map(
        ([x, y, h], i) => (
          <i
            className="fire"
            key={x}
            style={{
              left: (100 * x) / width + '%',
              bottom: 100 - (100 * y) / height + '%',
              height: (100 * h) / width + 'cqw',
              animationDelay: -i * 0.37 + 's',
            }}
          />
        ),
      )}
      {menu ? (
        <div className="showcase">
          <GameCanvas menu dice={showcase} />
        </div>
      ) : (
        <div className="haunt" style={{ opacity: [0, 0.38, 0.72, 1][level] }}>
          <i />
          <i />
          {level === 3 && (
            <>
              <b />
              <b />
              <b />
            </>
          )}
        </div>
      )}
    </div>
  );
}
