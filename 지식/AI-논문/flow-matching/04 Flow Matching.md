# Flow Matching

- 기록일: 2026-12-03
- 출처: Yaron Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, Matt Le. Flow Matching for Generative Modeling. arXiv:2210.02747, 2022-10-06 (v2 2023-02-08). https://arxiv.org/abs/2210.02747
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[03 FFJORD|FFJORD]] [[05 Rectified Flow|Rectified Flow]] [[08 OT-CFM|OT-CFM]] [[07 확률적 보간, 흐름과 확산의 통합|확률적 보간, 흐름과 확산의 통합]] [[09 Flow Matching 가이드|Flow Matching 가이드]]
- 태그: #AI논문 #흐름매칭 #CFM

연속 정규화 흐름의 벡터장을, ODE를 풀지 않고, 조건부 경로의 속도로 회귀해 배운다. 조건부 손실과 전체 손실은 매개변수 기울기가 같다.

## 문제

[[03 FFJORD|FFJORD]]의 최대가능도는 학습마다 ODE를 시뮬레이션한다. 확산은 시뮬레이션 없이 크지만, 경로가 단순 확산에 묶여 샘플링이 길다. 논문은 임의의 확률 경로를 만드는 벡터장을 회귀로 맞추고 싶다.

## 흐름

벡터장 $v_t$의 흐름은

$$\frac{d}{dt}\phi_t(x)=v_t(\phi_t(x)),\qquad \phi_0(x)=x.$$

목표 밀도 경로를 $p_t$, 그것을 만드는 벡터장을 $u_t$라 하면 Flow Matching 손실은

$$\mathcal{L}_{\mathrm{FM}}(\theta)=\mathbb{E}_{t,\,p_t(x)}\|v_t(x)-u_t(x)\|^2,\qquad t\sim\mathrm{Unif}[0,1].$$

손실이 0이면 배운 CNF는 $p_t$를 만든다. 그러나 $u_t$는 보통 닫힌 꼴이 없다.

데이터 표본 $x_1\sim q$에 대한 조건부 경로 $p_t(x\mid x_1)$과 조건부 벡터장 $u_t(x\mid x_1)$을 둔다. 주변 경로와 주변 벡터장은

$$p_t(x)=\int p_t(x\mid x_1)\,q(x_1)\,dx_1,$$

$$u_t(x)=\int u_t(x\mid x_1)\,\frac{p_t(x\mid x_1)q(x_1)}{p_t(x)}\,dx_1.$$

정리 1. 조건부 벡터장이 조건부 경로를 만들면, 이 $u_t$는 주변 경로 $p_t$를 만든다. 둘은 연속 방정식을 만족한다.

그래도 $u_t$의 적분은 계산되지 않는다. 그래서 Conditional Flow Matching을 둔다.

$$\mathcal{L}_{\mathrm{CFM}}(\theta)=\mathbb{E}_{t,\,q(x_1),\,p_t(x\mid x_1)}\|v_t(x)-u_t(x\mid x_1)\|^2.$$

정리 2. $p_t(x)>0$가 모든 $x\in\mathbb{R}^d$, $t\in[0,1]$에서 성립하면, $\mathcal{L}_{\mathrm{CFM}}$과 $\mathcal{L}_{\mathrm{FM}}$은 $\theta$에 무관한 상수를 빼면 같다. 따라서

$$\nabla_\theta\mathcal{L}_{\mathrm{FM}}(\theta)=\nabla_\theta\mathcal{L}_{\mathrm{CFM}}(\theta).$$

기울기가 같으니, 못 구하는 $u_t$ 대신 표본 하나의 $u_t(\cdot\mid x_1)$에 회귀해도 같은 임계점으로 간다.

## 가우시안 경로와 직선

조건부 경로를 가우시안으로 두면

$$p_t(x\mid x_1)=\mathcal{N}\big(x\mid \mu_t(x_1),\,\sigma_t(x_1)^2 I\big).$$

흐름 $\psi_t(x)=\sigma_t(x_1)x+\mu_t(x_1)$을 만드는 벡터장은 정리 3에서 하나다.

$$u_t(x\mid x_1)=\frac{\sigma_t'(x_1)}{\sigma_t(x_1)}\big(x-\mu_t(x_1)\big)+\mu_t'(x_1).$$

분산 폭발, 분산 보존 확산의 조건부 경로는 이 $\mu_t,\sigma_t$의 특별한 경우다. 그 조건부 벡터장은 Song 등의 확률 흐름 ODE와 맞닿는다고 논문 부록 D가 적는다.

최적수송 쪽은 평균과 표준편차가 시간에 선형이다.

$$\mu_t(x_1)=t x_1,\qquad \sigma_t(x_1)=1-(1-\sigma_{\min})t.$$

$$\psi_t(x)=\big(1-(1-\sigma_{\min})t\big)x+t x_1,$$

$$u_t(x\mid x_1)=\frac{x_1-(1-\sigma_{\min})x}{1-(1-\sigma_{\min})t}.$$

이때 CFM은 상수 방향에 회귀한다.

$$\mathcal{L}_{\mathrm{CFM}}(\theta)=\mathbb{E}_{t,q(x_1),p(x_0)}\big\|v_t(\psi_t(x_0))-\big(x_1-(1-\sigma_{\min})x_0\big)\big\|^2.$$

조건부 흐름은 직선이다. 확산 조건부 벡터장보다 식이 $t\in[0,1]$ 전체에서 정의된다. 논문은 이 직선이 확산 경로보다 학습과 생성이 빠르고, ImageNet에서 가능도와 샘플 품질이 비교한 확산 방법보다 낫다고 한다. 그 표의 숫자는 여기 옮기지 않는다.

## 비유

학급 전체의 평균 이동을 직접 재지 않고, 학생 한 명의 목적지와 그 학생의 속도만 맞춘다. 학생을 데이터 분포대로 뽑으면, 맞춰 온 속도의 기울기가 학급 평균 속도를 맞출 때의 기울기와 같다. 조건은 밀도가 0이 되지 않는 것이다.

## 한계와 뒤

조건부 쌍은 노이즈와 데이터를 독립으로 잇는 쪽에 가깝다. 그 짝을 최적수송으로 바꾸는 것이 [[08 OT-CFM|OT-CFM]]이다. 직선을 결합 쪽에서 두고 정류를 반복하는 것이 [[05 Rectified Flow|Rectified Flow]]다. 설계 선택과 코드는 [[09 Flow Matching 가이드|Flow Matching 가이드]]에 모인다.

## 내 말로 다시 설명하기

1. FM과 CFM은 무엇이 다른가? FM은 주변 벡터장 $u_t(x)$에 회귀한다. CFM은 표본 $x_1$이 주어졌을 때의 $u_t(x\mid x_1)$에 회귀한다.
2. 왜 기울기가 같은가? $u_t(x)$가 조건부 벡터장의 사후 평균이고, $p_t>0$이면 두 제곱 손실이 $\theta$에 무관한 상수만큼만 다르기 때문이다. 정리 2다.
3. 최적수송 경로의 속도는 왜 단순한가? $\psi_t$가 $x_0$와 $x_1$의 선형 보간이라, 시간 미분이 $x_1-(1-\sigma_{\min})x_0$로 시간에 대해 상수다.

이전: [[03 FFJORD|FFJORD]] · 다음: [[05 Rectified Flow|Rectified Flow]]
