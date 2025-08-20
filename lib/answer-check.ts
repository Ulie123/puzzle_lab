export function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

export function similarity(a: string, b: string) {
  const A = norm(a), B = norm(b)
  const m = A.length, n = B.length
  const dp = Array.from({length: m+1}, () => new Array(n+1).fill(0))
  for (let i=0;i<=m;i++) dp[i][0]=i
  for (let j=0;j<=n;j++) dp[0][j]=j
  for (let i=1;i<=m;i++) {
    for (let j=1;j<=n;j++) {
      dp[i][j] = A[i-1]===B[j-1] ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
    }
  }
  const dist = dp[m][n]
  const maxLen = Math.max(m, n) || 1
  return 1 - dist / maxLen
}

export function isCorrect(user: string, accepted: string[]) {
  const score = Math.max(...accepted.map(ans => similarity(user, ans)))
  return score >= 0.85
}
