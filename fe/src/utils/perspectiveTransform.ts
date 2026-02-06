/**
 * Perspective Transform (Homography) 변환 클래스
 * 4점 이상의 대응점으로 원근 변환 행렬을 계산
 */
export class PerspectiveTransform {
  private matrix: number[][];

  constructor(srcPoints: number[][], dstPoints: number[][]) {
    this.matrix = this.computeMatrix(srcPoints, dstPoints);
  }

  private computeMatrix(src: number[][], dst: number[][]): number[][] {
    const n = src.length;
    const A: number[][] = [];
    const b: number[] = [];

    for (let i = 0; i < n; i++) {
      const [sx, sy] = src[i];
      const [dx, dy] = dst[i];
      A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
      A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
      b.push(dx, dy);
    }

    const h = n === 4 ? this.solve(A, b) : this.solveLeastSquares(A, b);

    return [
      [h[0], h[1], h[2]],
      [h[3], h[4], h[5]],
      [h[6], h[7], 1],
    ];
  }

  /** Gaussian Elimination (부분 피벗) — 8x8 정방행렬용 */
  private solve(A: number[][], b: number[]): number[] {
    const n = A.length;
    // Augmented matrix 생성
    const M: number[][] = A.map((row, i) => [...row, b[i]]);

    for (let col = 0; col < n; col++) {
      // 부분 피벗: 현재 열에서 절대값이 가장 큰 행을 선택
      let maxRow = col;
      let maxVal = Math.abs(M[col][col]);
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(M[row][col]) > maxVal) {
          maxVal = Math.abs(M[row][col]);
          maxRow = row;
        }
      }
      [M[col], M[maxRow]] = [M[maxRow], M[col]];

      const pivot = M[col][col];
      if (Math.abs(pivot) < 1e-12) continue;

      // 현재 행을 피벗으로 나누기
      for (let j = col; j <= n; j++) {
        M[col][j] /= pivot;
      }

      // 다른 행에서 현재 열 소거
      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const factor = M[row][col];
        for (let j = col; j <= n; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }

    return M.map((row) => row[n]);
  }

  /** 최소제곱법: (A^T A) h = A^T b */
  private solveLeastSquares(A: number[][], b: number[]): number[] {
    const rows = A.length;
    const cols = A[0].length;

    // A^T * A (cols x cols)
    const AtA: number[][] = Array.from({ length: cols }, () => new Array(cols).fill(0));
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < cols; j++) {
        let sum = 0;
        for (let k = 0; k < rows; k++) {
          sum += A[k][i] * A[k][j];
        }
        AtA[i][j] = sum;
      }
    }

    // A^T * b (cols)
    const Atb: number[] = new Array(cols).fill(0);
    for (let i = 0; i < cols; i++) {
      let sum = 0;
      for (let k = 0; k < rows; k++) {
        sum += A[k][i] * b[k];
      }
      Atb[i] = sum;
    }

    return this.solve(AtA, Atb);
  }

  public transform(x: number, y: number): [number, number] {
    const m = this.matrix;
    const w = m[2][0] * x + m[2][1] * y + m[2][2];
    return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w, (m[1][0] * x + m[1][1] * y + m[1][2]) / w];
  }
}
