# Rectified Flow

- 기록일: 2026-12-03
- 출처: Xingchao Liu, Chengyue Gong, Qiang Liu. Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow. arXiv:2209.03003, 2022-09-07. https://arxiv.org/abs/2209.03003
- 관련: [[흐름 매칭 개요]] [[Flow Matching]] [[OT-CFM]] [[확률적 보간, 흐름과 확산의 통합]] [[Rectified Flow를 키운 트랜스포머]]
- 태그: #AI논문 #RectifiedFlow #생성모델

두 분포에서 뽑은 점을 직선으로 잇고 그 방향 $X_1-X_0$을 regression으로 맞춰 ODE를 만든다. 그 ODE의 양 끝을 다시 pair로 쓰면 경로가 더 곧아진다.

## 문제

생성과 domain transfer는 둘 다 분포 $\pi_0$와 $\pi_1$ 사이의 대응이 없다. optimal transport(OT)는 그 대응을 비용으로 고르지만 논문은 OT가 고차원·대량 데이터에서 느리고 transport cost가 학습 성능과 완전히 같지는 않다고 본다. 대신 두 점 사이의 최단 경로, 곧 직선을 따르게 한다.

## 식

$(X_0,X_1)$의 linear interpolation은

$$X_t=t X_1+(1-t)X_0.$$

이 경로는 $\mathrm{d}X_t=(X_1-X_0)\,\mathrm{d}t$를 따르지만 갱신에 미래 $X_1$이 필요해서 인과적이지 않다. rectified flow는 그 방향을 현재 위치만 보는 vector field로 맞춘다.

$$\min_v\int_0^1\mathbb{E}\big\|(X_1-X_0)-v(X_t,t)\big\|^2\,\mathrm{d}t.$$

배운 $v$로 적분한다.

$$\mathrm{d}Z_t=v(Z_t,t)\,\mathrm{d}t.$$

$Z_0\sim\pi_0$에서 앞으로 풀면 $\pi_1$로, 부호를 바꿔 뒤로 풀면 반대다. objective가 시간에 대칭이라 앞뒤가 같이 학습된다.

straightness는

$$S(\boldsymbol{Z})=\int_0^1\mathbb{E}\big\|(Z_1-Z_0)-\dot Z_t\big\|^2\,\mathrm{d}t$$

이다. $S=0$이면 정확한 직선이다.

정의 3.1–3.2. 경로 $\boldsymbol{X}$의 expected velocity는 $v^{\boldsymbol{X}}(x,t)=\mathbb{E}[\dot X_t\mid X_t=x]$다. 이 velocity로 적분한 과정이 rectified flow다.

정리 3.3. $\boldsymbol{X}$가 rectifiable하면, 그 rectified flow $\boldsymbol{Z}$는 모든 $t$에서 $\mathrm{Law}(Z_t)=\mathrm{Law}(X_t)$다. marginal은 유지한 채 궤적만 교차 없이 다시 잇는다.

정리 3.7. $k$번째 rectified flow를 $\boldsymbol{Z}^k$라 하면

$$\min_{k\in\{0,\ldots,K\}} S(\boldsymbol{Z}^k)\le \frac{\mathbb{E}\|X_1-X_0\|^2}{K}.$$

reflow를 반복하면 straightness가 0 쪽으로 간다. 논문은 reflow로 얻은 flow를 추론 때 성긴 시간 격자로, 심지어 Euler step 한 번으로도 시뮬레이션할 수 있다고 한다. reflow를 너무 많이 반복하면 $v$의 추정 오차가 쌓일 수 있으니 많이 반복하지 말라고 적는다. 곧은 flow는 양 끝을 신경망에 distill해 한 번에 예측할 수도 있다.

probability flow ODE와 DDIM은 비선형 rectified flow의 경우로 다룬다 (2.3절, 3.5절).

## 비유

여러 사람이 동시에 직진하면 길이 겹친다. 교차점에서 누구의 속도를 따를지 평균으로 정하면, 각자 직선은 아니어도 서로 안 부딪히는 하나의 흐름이 된다. 그 흐름의 출발과 도착을 다시 직선으로 잇고 같은 일을 반복하면 길이 점점 곧아진다.

## 한계와 뒤

independent coupling의 직선은 교차가 많다. [[OT-CFM]]은 pair 자체를 transport cost로 고른다. [[Rectified Flow를 키운 트랜스포머]]는 이 공식을 이미지에서 트랜스포머로 키웠다. [[Flow Matching]]의 OT conditional path도 직선이지만 noise를 $\sigma_{\min}$까지 남기는 등 식이 꼭 같지는 않다.

이미지 생성·변환·domain adaptation에서 잘 된다는 것은 논문의 실험 주장이다. 표의 숫자는 여기 적지 않는다.

## 파인만식 정리

두 분포에서 뽑은 점을 직선으로 잇고 그 방향을 현재 위치만 보는 vector field로 regression한 뒤, 그 결과의 양 끝을 다시 pair로 삼아 되풀이하면 경로가 점점 곧아진다.

생성이든 domain transfer든 $\pi_0$의 어느 점이 $\pi_1$의 어느 점으로 가야 하는지 대응이 주어지지 않는다. 가장 쉬운 대응은 아무렇게나 뽑은 두 점을 직선으로 잇는 것인데, 직선의 속도 $X_1-X_0$은 도착점을 알아야 해서 생성 때는 쓸 수 없다. 그래서 중간 지점 $X_t$와 시간만 보고 그 방향을 예측하는 $v$를 제곱 오차로 맞춘다. 같은 위치를 여러 직선이 지나면 $v$는 그 방향들의 평균을 배우고, 정리 3.3은 이렇게 얻은 flow가 각 시각의 분포를 그대로 둔 채 궤적을 교차 없이 다시 잇는다고 말한다. 다시 이은 궤적은 직선이 아니니, 배운 ODE의 출발점과 도착점을 새 pair로 잡고 같은 regression을 반복한다. 이것이 reflow이고, 논문은 곧아진 flow를 Euler step 한 번으로도 시뮬레이션할 수 있다고 한다.

### 스스로 묻고 답하기

1. regression target은 뭔가? interpolant $X_t$에서 본 $X_1-X_0$이다. 시간에 대해 상수인 방향이다.
2. 왜 ODE로 바꿔야 하나? linear interpolation의 미분은 도착점 $X_1$을 알아야 해서 생성 때 쓸 수 없다. $v(Z_t,t)$는 현재 위치만 본다.
3. reflow는 무엇을 반복하나? 배운 ODE의 양 끝 $(Z_0,Z_1)$을 새 pair로 두고 다시 직선 regression을 한다. 정리 3.7은 그 straightness의 최솟값이 $1/K$로 줄어든다고 말한다.
4. reflow는 많이 할수록 좋은가? 논문은 반복할수록 $v$의 추정 오차가 쌓일 수 있으니 많이 반복하지 말라고 적는다.
5. [[OT-CFM]]과는 어디가 다른가? 둘 다 independent coupling의 교차를 문제 삼는다. rectified flow는 배운 ODE의 양 끝으로 pair를 다시 만들고, OT-CFM은 pair 자체를 transport cost로 고른다.

### 아직 막히는 곳

- 정리 3.3의 rectifiable은 어떤 조건이고 언제 깨지나? 본문은 이름만 적는다.
- 정리 3.7은 왜 마지막 flow가 아니라 $K$번 중 최솟값의 straightness를 묶나? 추정 오차가 쌓인다는 경고와는 어떻게 맞물리나?
- probability flow ODE와 DDIM이 비선형 rectified flow의 경우라는 것은 어떤 interpolation을 쓴다는 뜻인가? 본문은 절 번호만 남긴다.
