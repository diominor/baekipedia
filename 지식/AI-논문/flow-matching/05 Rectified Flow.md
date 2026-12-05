# Rectified Flow

- 기록일: 2026-12-03
- 출처: Xingchao Liu, Chengyue Gong, Qiang Liu. Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow. arXiv:2209.03003, 2022-09-07. https://arxiv.org/abs/2209.03003
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[04 Flow Matching|Flow Matching]] [[08 OT-CFM|OT-CFM]] [[07 확률적 보간, 흐름과 확산의 통합|확률적 보간, 흐름과 확산의 통합]] [[12 Rectified Flow를 키운 트랜스포머|Rectified Flow를 키운 트랜스포머]]
- 태그: #AI논문 #RectifiedFlow #생성모델

두 분포에서 뽑은 점을 직선으로 잇고, 그 방향 $X_1-X_0$을 회귀해 ODE를 만든다. 그 ODE의 양 끝을 다시 짝으로 쓰면 경로가 더 곧아진다.

## 문제

생성과 도메인 이동은 둘 다, 분포 $\pi_0$와 $\pi_1$ 사이의 대응이 없다. 최적수송은 그 대응을 비용으로 고르지만, 논문은 고차원·대량 데이터에서 느리고, 수송 비용이 학습 성능과 완전히 같지는 않다고 본다. 대신 두 점 사이의 최단 경로, 곧 직선을 따르게 한다.

## 식

$(X_0,X_1)$의 선형 보간은

$$X_t=t X_1+(1-t)X_0.$$

이 경로는 $\mathrm{d}X_t=(X_1-X_0)\,\mathrm{d}t$를 따르지만, 갱신에 미래 $X_1$이 필요해서 인과적이지 않다. rectified flow는 그 방향을, 현재 위치만 보는 벡터장으로 맞춘다.

$$\min_v\int_0^1\mathbb{E}\big\|(X_1-X_0)-v(X_t,t)\big\|^2\,\mathrm{d}t.$$

배운 $v$로 적분한다.

$$\mathrm{d}Z_t=v(Z_t,t)\,\mathrm{d}t.$$

$Z_0\sim\pi_0$에서 앞으로 풀면 $\pi_1$로, 부호를 바꿔 뒤로 풀면 반대다. 목적식이 시간에 대칭이라 앞뒤가 같이 학습된다.

곧음은

$$S(\boldsymbol{Z})=\int_0^1\mathbb{E}\big\|(Z_1-Z_0)-\dot Z_t\big\|^2\,\mathrm{d}t$$

이다. $S=0$이면 정확한 직선이다.

정의 3.1–3.2. 경로 $\boldsymbol{X}$의 기대 속도는 $v^{\boldsymbol{X}}(x,t)=\mathbb{E}[\dot X_t\mid X_t=x]$다. 이 속도로 적분한 과정이 rectified flow다.

정리 3.3. $\boldsymbol{X}$가 정류 가능하면, 그 rectified flow $\boldsymbol{Z}$는 모든 $t$에서 $\mathrm{Law}(Z_t)=\mathrm{Law}(X_t)$다. 가장자리는 유지한 채 궤적만 교차 없이 다시 잇는다.

정리 3.7. $k$번째 rectified flow를 $\boldsymbol{Z}^k$라 하면

$$\min_{k\in\{0,\ldots,K\}} S(\boldsymbol{Z}^k)\le \frac{\mathbb{E}\|X_1-X_0\|^2}{K}.$$

정류를 반복하면 곧음이 0 쪽으로 간다. 논문은 재귀 정류(reflow)가 추론 때 성긴 시간 격자, 심지어 오일러 한 걸음으로도 시뮬레이션할 수 있는 흐름을 만든다고 한다. 정류를 너무 많이 반복하면 $v$의 추정 오차가 쌓일 수 있어, 많이 반복하지 말라고 적는다. 곧은 흐름은 양 끝을 신경망에 증류해 한 번에 예측할 수도 있다.

확률 흐름 ODE와 DDIM은 비선형 rectified flow의 경우로 둔다 (2.3절, 3.5절).

## 비유

여러 사람이 동시에 직진하면 길이 겹친다. 교차점에서 누구의 속도를 따를지 평균으로 정하면, 각자 직선은 아니어도 서로 안 부딪히는 하나의 흐름이 된다. 그 흐름의 출발과 도착을 다시 직선으로 잇고 같은 일을 반복하면 길이 점점 곧아진다.

## 한계와 뒤

독립 짝의 직선은 교차가 많다. 짝 자체를 수송 비용으로 고르는 쪽이 [[08 OT-CFM|OT-CFM]]이다. 이미지에서 이 공식을 트랜스포머로 키운 것이 [[12 Rectified Flow를 키운 트랜스포머|Rectified Flow를 키운 트랜스포머]]다. [[04 Flow Matching|Flow Matching]]의 최적수송 조건부 경로도 직선이지만, 노이즈를 $\sigma_{\min}$까지 남기는 등 식이 꼭 같지는 않다.

이미지 생성·변환·도메인 적응에서 잘 된다는 것은 논문의 실험 주장이다. 표의 숫자는 여기 적지 않는다.

## 내 말로 다시 설명하기

1. 회귀 목표는 뭔가? 보간점 $X_t$에서 본 $X_1-X_0$이다. 시간에 대해 상수인 방향이다.
2. 왜 ODE로 바꿔야 하나? 선형 보간의 미분은 도착점 $X_1$을 알아야 해서, 생성 때 쓸 수 없다. $v(Z_t,t)$는 현재 위치만 본다.
3. reflow는 무엇을 반복하나? 배운 ODE의 양 끝 $(Z_0,Z_1)$을 새 짝으로 두고, 다시 직선 회귀를 한다. 정리 3.7은 그 곧음의 최솟값이 $1/K$로 줄어든다고 말한다.

이전: [[04 Flow Matching|Flow Matching]] · 다음: [[06 확률적 보간|확률적 보간]]
