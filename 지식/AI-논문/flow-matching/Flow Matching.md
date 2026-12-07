# Flow Matching

- 기록일: 2026-12-03
- 출처: Yaron Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, Matt Le. Flow Matching for Generative Modeling. arXiv:2210.02747, 2022-10-06 (v2 2023-02-08). https://arxiv.org/abs/2210.02747
- 관련: [[흐름 매칭 개요]] [[FFJORD]] [[Rectified Flow]] [[OT-CFM]] [[확률적 보간, 흐름과 확산의 통합]] [[Flow Matching 가이드]]
- 태그: #AI논문 #흐름매칭 #CFM

ODE를 풀지 않고 CNF(continuous normalizing flow)의 vector field를 conditional path의 속도로 regression해 배운다. conditional loss와 전체 loss는 parameter gradient가 같다.

## 문제

[[FFJORD]]의 maximum likelihood는 학습마다 ODE를 시뮬레이션한다. diffusion은 시뮬레이션 없이 scale되지만 경로가 단순 diffusion에 묶여 샘플링이 길다. 논문은 임의의 probability path를 만드는 vector field를 regression으로 맞추고 싶다.

## Flow

vector field $v_t$의 flow는

$$\frac{d}{dt}\phi_t(x)=v_t(\phi_t(x)),\qquad \phi_0(x)=x.$$

목표 밀도 경로를 $p_t$, 그것을 만드는 vector field를 $u_t$라 하면 Flow Matching loss는

$$\mathcal{L}_{\mathrm{FM}}(\theta)=\mathbb{E}_{t,\,p_t(x)}\|v_t(x)-u_t(x)\|^2,\qquad t\sim\mathrm{Unif}[0,1].$$

loss가 0이면 배운 CNF는 $p_t$를 만든다. 그러나 $u_t$는 보통 closed form이 없다.

데이터 sample $x_1\sim q$에 대한 conditional path $p_t(x\mid x_1)$과 conditional vector field $u_t(x\mid x_1)$을 둔다. marginal path와 marginal vector field는

$$p_t(x)=\int p_t(x\mid x_1)\,q(x_1)\,dx_1,$$

$$u_t(x)=\int u_t(x\mid x_1)\,\frac{p_t(x\mid x_1)q(x_1)}{p_t(x)}\,dx_1.$$

정리 1. conditional vector field가 conditional path를 만들면, 이 $u_t$는 marginal path $p_t$를 만든다. 둘은 continuity equation을 만족한다.

그래도 $u_t$의 적분은 계산되지 않는다. 그래서 Conditional Flow Matching을 둔다.

$$\mathcal{L}_{\mathrm{CFM}}(\theta)=\mathbb{E}_{t,\,q(x_1),\,p_t(x\mid x_1)}\|v_t(x)-u_t(x\mid x_1)\|^2.$$

정리 2. $p_t(x)>0$가 모든 $x\in\mathbb{R}^d$, $t\in[0,1]$에서 성립하면, $\mathcal{L}_{\mathrm{CFM}}$과 $\mathcal{L}_{\mathrm{FM}}$은 $\theta$에 무관한 상수를 빼면 같다. 따라서

$$\nabla_\theta\mathcal{L}_{\mathrm{FM}}(\theta)=\nabla_\theta\mathcal{L}_{\mathrm{CFM}}(\theta).$$

gradient가 같으니, 못 구하는 $u_t$ 대신 sample 하나의 $u_t(\cdot\mid x_1)$에 regression해도 같은 critical point로 간다.

## 가우시안 경로와 직선

conditional path를 가우시안으로 두면

$$p_t(x\mid x_1)=\mathcal{N}\big(x\mid \mu_t(x_1),\,\sigma_t(x_1)^2 I\big).$$

flow $\psi_t(x)=\sigma_t(x_1)x+\mu_t(x_1)$을 만드는 vector field는 정리 3에 따르면 하나뿐이다.

$$u_t(x\mid x_1)=\frac{\sigma_t'(x_1)}{\sigma_t(x_1)}\big(x-\mu_t(x_1)\big)+\mu_t'(x_1).$$

VE, VP diffusion의 conditional path는 이 $\mu_t,\sigma_t$의 특별한 경우다. 그 conditional vector field는 Song 등의 probability flow ODE와 맞닿는다고 논문 부록 D가 적는다.

optimal transport(OT) 쪽은 평균과 표준편차가 시간에 선형이다.

$$\mu_t(x_1)=t x_1,\qquad \sigma_t(x_1)=1-(1-\sigma_{\min})t.$$

$$\psi_t(x)=\big(1-(1-\sigma_{\min})t\big)x+t x_1,$$

$$u_t(x\mid x_1)=\frac{x_1-(1-\sigma_{\min})x}{1-(1-\sigma_{\min})t}.$$

이때 CFM은 상수 방향에 regression한다.

$$\mathcal{L}_{\mathrm{CFM}}(\theta)=\mathbb{E}_{t,q(x_1),p(x_0)}\big\|v_t(\psi_t(x_0))-\big(x_1-(1-\sigma_{\min})x_0\big)\big\|^2.$$

conditional flow는 직선이다. diffusion의 conditional vector field와 달리 식이 $t\in[0,1]$ 전체에서 정의된다. 논문은 이 직선이 diffusion 경로보다 학습과 생성이 빠르고 ImageNet에서 likelihood와 샘플 품질이 비교한 diffusion 방법보다 낫다고 한다. 그 표의 숫자는 여기 옮기지 않는다.

## 비유

학급 전체의 평균 이동을 직접 재지 않고 학생 한 명의 목적지와 그 학생의 속도만 맞춘다. 학생을 데이터 분포대로 뽑으면, 맞춰 온 속도의 gradient가 학급 평균 속도를 맞출 때의 gradient와 같다. 조건은 밀도가 0이 되지 않는 것이다.

## 한계와 뒤

conditional pair는 noise와 데이터를 독립으로 잇는 쪽에 가깝다. [[OT-CFM]]은 그 pair를 OT로 바꾼다. [[Rectified Flow]]는 직선을 coupling 쪽에서 두고 reflow한다. 설계 선택과 코드는 [[Flow Matching 가이드]]에 모인다.

## 파인만식 정리

데이터 전체의 목표 velocity field는 못 구하지만, sample 하나를 조건으로 한 속도에 regression해도 parameter gradient가 같으니 CNF를 ODE 없이 학습할 수 있다는 논문이다.

신경망 $v_t$가 배우는 것은 시간마다 점을 어느 쪽으로 밀지 정하는 vector field다. 원래 정답은 원하는 밀도 경로 $p_t$를 만드는 marginal vector field $u_t$인데, 모든 데이터에 대한 적분이라 closed form이 없다. 그래서 데이터 점 $x_1$ 하나를 정해 두고 그 점으로 가는 conditional path의 속도 $u_t(x\mid x_1)$를 정답으로 써서, 신경망 출력을 이 속도에 제곱 오차로 맞춘다. 정리 2는 $p_t>0$이면 이 conditional loss와 원래 loss가 $\theta$와 무관한 상수만큼만 달라 gradient가 같다고 말하고, 본문의 학급 비유가 이 대목이다. conditional path를 가우시안으로 두면 VE·VP diffusion 경로와 OT 경로가 같은 식의 특별한 경우가 된다. OT 경로에서는 regression 목표가 시간에 따라 변하지 않는 방향 $x_1-(1-\sigma_{\min})x_0$이 된다.

### 스스로 묻고 답하기

1. FM과 CFM은 무엇이 다른가? FM은 marginal vector field $u_t(x)$에 regression한다. CFM은 sample $x_1$이 주어졌을 때의 $u_t(x\mid x_1)$에 regression한다.
2. 왜 gradient가 같은가? $u_t(x)$가 conditional vector field의 posterior mean이고 $p_t>0$이면 두 squared loss가 $\theta$에 무관한 상수만큼만 다르기 때문이다. 정리 2다.
3. OT 경로의 속도는 왜 단순한가? $\psi_t$가 $x_0$와 $x_1$의 linear interpolation이라 시간 미분이 $x_1-(1-\sigma_{\min})x_0$로 시간에 대해 상수다.
4. 이 직선은 [[Rectified Flow]]의 직선과 같은가? 둘 다 직선이지만 식이 꼭 같지는 않다. 여기 OT 경로는 noise를 $\sigma_{\min}$까지 남기고, pair도 noise와 데이터를 독립으로 잇는 쪽에 가깝다.

### 아직 막히는 곳

- 정리 2의 조건 $p_t>0$이 깨지는 경로라면 CFM으로 바꿔 쓴 학습에서 무엇이 어긋나나?
- conditional flow는 직선인데, 독립 pair의 직선들을 평균한 marginal flow도 곧은가? 본문은 이 물음을 [[OT-CFM]]과 [[Rectified Flow]]로 넘긴다.
- 부록 D가 말하는 diffusion의 conditional vector field와 probability flow ODE의 맞닿음은 정확히 어떤 대응인가?
