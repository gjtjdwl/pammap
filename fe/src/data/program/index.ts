import { chungbukPrograms } from './chungbuk';
import { chungnamPrograms } from './chungnam';
import { gangwonPrograms } from './gangwon';
import { gyeongbukPrograms } from './gyeongbuk';
import { gyeonggiPrograms } from './gyeonggi';
import { gyeongnamPrograms } from './gyeongnam';
import { jejuPrograms } from './jeju';
import { jeonbukPrograms } from './jeonbuk';
import { jeonnamPrograms } from './jeonnam';

export const programsByFestivalId: Record<string, unknown[]> = {
  chungbuk: chungbukPrograms,
  chungnam: chungnamPrograms,
  gangwon: gangwonPrograms,
  gyeongbuk: gyeongbukPrograms,
  gyeonggi: gyeonggiPrograms,
  gyeongnam: gyeongnamPrograms,
  jeju: jejuPrograms,
  jeonbuk: jeonbukPrograms,
  jeonnam: jeonnamPrograms,
} as const;
