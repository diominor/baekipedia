# Vision Transformers Need Registers

- 기록일: 2026-11-30
- 출처: Timothée Darcet, Maxime Oquab, Julien Mairal, Piotr Bojanowski. Vision Transformers Need Registers. arXiv:2309.16588, 2023-09-28 공개, v2는 2024-04-12. https://arxiv.org/abs/2309.16588
- 관련: [[고노름 아티팩트 토큰]] [[register 토큰]]
- 태그: #AI논문 #ViT #트랜스포머 #파인만기법

큰 ViT는 정보가 적은 배경 패치를 내부 계산용 메모로 쓴다. 그 토큰은 출력 norm이 유난히 크고 어텐션 맵에 튀는 점으로 보인다. 이미지와 상관없는 register 토큰을 입력에 넣고 출력에서는 빼면, 그 계산이 패치 밖으로 나가 맵이 깨끗해진다.

어텐션 맵은 한 토큰이 각 이미지 조각을 얼마나 참고하는지 밝기로 그린 그림이다. ViT(Vision Transformer)는 이미지를 패치로 잘라 토큰 시퀀스로 넣는다. norm은 그 토큰 벡터의 길이다.

메모할 종이가 없어 당장 안 읽는 책 여백에 낙서를 하는 것과 같다. 메모장을 따로 주면 책 면은 깨끗해진다. 여백은 정보가 적은 배경 패치고, 메모장은 register다. 다만 모델은 그 칸의 픽셀과 위치를 지운 뒤 이미지 전체 정보를 담으므로, 낙서보다 칸의 용도를 바꾸는 쪽에 가깝다.

## 관찰

DINOv2는 라벨 없이 image representation을 배우는 self-supervised 모델이고 DINO의 다음 버전이다. dense prediction, 곧 픽셀마다 답을 내는 일에서는 강한데 LOST와는 잘 안 맞았다. LOST는 라벨 없이 어텐션 정보로 물체 위치를 찾는 방법이다. DINO의 어텐션 맵은 물체 위를 깨끗이 보는데, DINOv2는 그렇지 않았다.

같은 튀는 점이 라벨로 학습한 DeiT-III와 문장-이미지로 학습한 OpenCLIP에도 있다. DINO만 예외로 깨끗하다 (그림 2). 분석의 중심은 DINOv2다.

이 점은 출력 norm이 대략 10배 큰 토큰이고, 전체 토큰의 약 2%다. DINOv2 ViT-g/14에서 보통 패치 norm은 대개 0에서 100 사이이고 150을 넘는 비율은 2.37%다. 이후 이 글은 norm 150 초과를 high-norm 토큰으로 부른다. 기준 150은 이 모델에 맞춰 손으로 고른 값이라 모델마다 달라질 수 있다 (그림 3). 자세한 성질은 [[고노름 아티팩트 토큰]]에 있다.

## 언제 나타나나

40층 DINOv2 ViT-g에서는 15층 근처에서 high-norm 토큰이 갈라진다. 학습을 약 3분의 1 지난 뒤에야 보이고, Tiny·Small·Base에는 없고 Large 이상(Large, Huge, giant)에 있다 (그림 4).

이 크기 기준은 DINOv2 분석이다. DeiT-III와 OpenCLIP은 Base와 Large 모두에서 outlier가 보인다 (그림 2, 2.2절). 논문은 어떤 학습 조건이 이를 만드는지를 끝까지 가르지 못했다고 적는다. 학습 방식, 모델 크기, 학습 길이가 모두 관여한다.

## 그 토큰 안에 있는 것

high-norm 토큰은 이웃 패치와 매우 비슷한 자리, 곧 균일한 배경에 잘 생긴다 (그림 5a, 그림 2). 공식 DINOv2는 positional embedding을 안티앨리어싱 없이 16×16에서 7×7로 늘려서 high-norm 위치가 세로 줄무늬로 몰린다. 어떤 자리는 20%가 넘는다. 저자들은 표 2(a)와 표 3의 DINOv2 결과에 안티앨리어싱을 넣었고 줄무늬는 사라진다. outlier는 그래도 feature map 가장자리에 많다. 사람 사진이 물체를 가운데 두어 가장자리가 배경인 경우가 많다는 해석이다 (부록 A, 그림 10·11).

linear probe는 feature를 freeze하고 그 위에 linear layer 하나만 학습해 남은 정보를 재는 실험이다. 여기서 high-norm 토큰은 자기 패치의 위치와 픽셀을 덜 담는다 (그림 5b).

- 위치 예측 top-1 정확도: 보통 토큰 41.7, outlier 22.8. 평균 거리는 0.79 대 5.09 (작을수록 낫다).
- 픽셀 복원 L2 오차: 18.38 대 25.23 (작을수록 낫다).

반대로 토큰 하나만 뽑아 이미지 종류를 맞히면 outlier가 보통 패치보다 낫고, CLS 토큰에 가깝다 (표 1). CLS 토큰은 이미지 전체를 대표하라고 넣는 토큰이다. ImageNet에서는 보통 65.8, outlier 69.0, CLS 86.0으로 차이가 작다. Aircraft에서는 17.1, 79.1, 87.3으로 차이가 크다.

해석은 이렇다. 큰 모델을 충분히 학습하면 정보가 중복된 패치를 알아보고 그 토큰에서 local 정보를 버린 뒤 global 정보를 넣고 뺀다. 계산을 몇 개 토큰에 모으는 일 자체는 나쁘지 않다. 그 일이 패치 토큰 안에서 일어나 local 정보를 지워서 문제가 된다.

## 고친 방법

패치 임베딩 뒤에 CLS 토큰처럼 학습되는 토큰을 더 붙인다. 이름은 register다. 이미지와 무관하다. 트랜스포머 출력에서는 register를 버리고 CLS와 패치 토큰만 쓴다. 학습 때와 추론 때 모두 그렇다 (그림 6). 이 장치는 Memory Transformer에서 먼저 나왔고 여기서는 ViT가 이미 하던 일을 패치 밖으로 격리하는 데 쓴다. [[register 토큰]]

## 결과

register를 넣고 학습하면 출력 패치의 큰 norm outlier가 사라진다. DeiT-III, OpenCLIP, DINOv2 모두 그렇다 (그림 7). 높은 norm은 register 쪽으로 옮겨 간다 (부록 D, 그림 15).

같은 학습으로 얻은 feature를 freeze하고 linear evaluation한 결과는 표 2(a)다. 성능이 떨어지지 않고 일부는 약간 오른다.

| 모델 | ImageNet Top-1 | ADE20k mIoU | NYUd rmse (작을수록 낫다) |
| --- | --- | --- | --- |
| DeiT-III | 84.7 | 38.9 | 0.511 |
| DeiT-III+reg | 84.7 | 39.1 | 0.512 |
| OpenCLIP | 78.2 | 26.6 | 0.702 |
| OpenCLIP+reg | 78.1 | 26.7 | 0.661 |
| DINOv2 | 84.3 | 46.6 | 0.378 |
| DINOv2+reg | 84.8 | 47.9 | 0.366 |

OpenCLIP 제로샷 ImageNet Top-1은 59.9에서 60.1이다 (표 2(b)). 이 OpenCLIP 재현의 절대 점수는 데이터 출처 때문에 낮다고 논문이 적는다. 쓴 데이터셋은 라이선스가 있는 Shutterstock 기반이다.

초록은 self-supervised vision 모델의 dense prediction에서 새 SOTA라고 말한다. 이 노트에 숫자로 적은 비교는 위 표처럼 register가 있을 때와 없을 때의 차이다.

개수는 DINOv2 ViT-L/14로 0, 1, 2, 4, 8, 16을 비교했다 (그림 8). 눈에 보이는 아티팩트는 register 1개로 사라진다. dense task에는 최적으로 보이는 개수가 있고 1개가 이득의 대부분을 가져온다. ImageNet은 개수를 늘리면 더 오른다. 본 실험은 4개를 유지했다. 그림 8 아래 그래프의 눈금 숫자는 HTML에 없어 여기 적지 않는다. register 4개의 연산량 증가는 2% 미만이고, 16개면 최대 약 6%다. parameter 증가는 무시할 만하다 (그림 12).

LOST의 corloc로 잰 결과는 표 3이다. corloc는 LOST가 쓰는 위치 점수다. DeiT와 OpenCLIP은 value를, DINOv2는 key를 썼다. feature 벡터끼리 곱해 만든 Gram matrix에는 bias를 손으로 더했다.

| 모델 | VOC 2007 | VOC 2012 | COCO 20k |
| --- | --- | --- | --- |
| DeiT-III | 11.7 | 13.1 | 10.7 |
| DeiT-III+reg | 27.1 | 32.7 | 25.1 |
| OpenCLIP | 38.8 | 44.3 | 31.0 |
| OpenCLIP+reg | 37.1 | 42.0 | 27.9 |
| DINOv2 | 35.3 | 40.2 | 26.9 |
| DINOv2+reg | 55.4 | 60.0 | 42.0 |

DINOv2는 VOC 2007에서 35.3에서 55.4로, 20.1이 오른다. Siméoni 등이 보고한 DINO의 61.9에는 아직 못 미친다. OpenCLIP은 register를 넣으면 오히려 조금 낮다. 부록 C는 OpenCLIP의 value projection이 register 없이도 outlier를 걸러 내는 것처럼 보인다고 한다. value는 어텐션에서 실제로 가져오는 값이다. outlier가 그 projection의 null space, 곧 지나도 거의 남지 않는 방향에 있는 듯하고 이유는 앞으로 풀 문제로 남긴다.

register들의 어텐션은 서로 같지 않다. 어떤 토큰은 장면의 다른 물체를 본다. Slot Attention과 비슷해 보이지만 그렇게 하라고 강제한 적은 없다 (그림 9). Slot Attention은 물체마다 슬롯을 나눠 보게 하는 방법이다. register를 어떻게 regularize할지는 앞으로 다룰 문제다.

## 한계와 남은 질문

- 아티팩트를 만드는 학습 요인을 끝까지 분리하지 못했다 (2.2절).
- DINO의 LOST 점수에는 아직 못 미친다 (표 3).
- OpenCLIP의 object discovery는 조금 나빠졌고 value가 outlier를 거르는 이유는 미지수다 (부록 C).
- register의 norm이 예전 outlier보다 몇 단계의 값으로 나뉘어 보이는 이유도 미지수다 (부록 D).
- MAE(가린 패치의 픽셀을 복원하는 self-supervised learning) ViT-Large에는 아티팩트가 없다. loss가 패치 지역에만 걸려 전역으로 모을 필요가 없기 때문이라는 가설이다. 이 모델의 ImageNet linear probe는 75%라 그대로 쓰기엔 낮고 fine-tuning이 필요하다고 적는다 (부록 E, 그림 17).
- 아티팩트는 마지막 블록의 모든 어텐션 헤드에 나타나고, 헤드마다 세기는 다르다 (부록 F, 그림 18).

## 내 말로 다시 설명하기

1. high-norm 토큰은 그 자리 픽셀을 더 자세히 담나? 아니다. 위치와 픽셀 복원이 보통 토큰보다 나쁘다 (그림 5b). 이미지 종류를 맞히는 정보는 더 많다 (표 1).
2. register 1개면 다 해결되나? 눈에 보이는 아티팩트는 1개로 사라진다 (그림 8). dense prediction은 개수에 최적이 있어 보이고 ImageNet은 더 넣을수록 오른다. 논문의 본 실험은 4개다.
3. 학습이 끝난 모델에 토큰만 붙이면 고쳐지나? 논문은 그 실험을 하지 않았다. register는 학습 입력에 넣고, 출력에서는 버린다 (그림 6).

## 실무 메모

아래는 논문 문장을 옮긴 것이 아니라, 보여 준 범위 안에서 내가 적어 두는 추론이다.

- ViT feature를 쓸 때 어텐션 맵이 밋밋한 배경에서 점으로 튀면 high-norm 토큰을 의심할 만하다. 논문이 그 패턴을 보인 모델은 DeiT-III, OpenCLIP, DINOv2다 (그림 2). DINO와 MAE는 그렇지 않았다.
- 맵이 지저분하다고 dense prediction까지 망가지지는 않는다. DINOv2는 아티팩트가 있어도 표 2의 depth·segmentation이 강했고 register 뒤에 더 올랐다.
- 실제로 쓰는 벡터가 어텐션의 value라면 맵의 점과 다를 수 있다. OpenCLIP이 그 예이고 LOST 점수는 오히려 조금 내려갔다 (표 3, 부록 C).
- 이 수정은 다시 학습하는 수정이다. 체크포인트에 토큰만 덧붙여 고친다는 결과는 논문에 없다.

## 파인만식 정리

큰 ViT는 정보가 적은 배경 패치 몇 개를 내부 계산용 메모로 쓰고, 그 메모 자리를 register라는 별도 토큰으로 옮겨 주면 패치 feature와 어텐션 맵이 깨끗해진다.

출발점은 DINOv2의 어텐션 맵이 DINO와 달리 배경 곳곳에서 점으로 튀어 LOST와 잘 맞지 않았다는 관찰이다. 그 점은 출력 norm, 곧 토큰 벡터의 길이가 150을 넘는 패치 토큰이고, DINOv2에서는 Large 이상 모델이 학습을 약 3분의 1 지난 뒤 이웃과 거의 같은 배경 자리에 생긴다. feature를 freeze하고 linear layer 하나만 얹어 재 보면 이 토큰은 자기 위치와 픽셀은 덜 담고 이미지 종류는 보통 패치보다 잘 맞히며, 저자들은 이를 모델이 중복 패치의 local 정보를 버리고 그 자리에서 global 계산을 한다는 뜻으로 읽는다. 그래서 계산은 막지 않고 자리만 뺀다. 입력에 학습되는 register를 붙이고 출력에서 버리면 outlier가 패치에서 사라지고, linear evaluation은 떨어지지 않으며, LOST 점수는 DeiT-III와 DINOv2에서 크게 오른다. OpenCLIP의 LOST가 조금 내려간 이유와 아티팩트를 만드는 학습 조건은 풀리지 않은 채 남았다.

### 스스로 묻고 답하기

1. 계산을 몇 개 토큰에 모으는 것 자체가 문제인가? 본문은 그렇게 보지 않는다. 그 일이 패치 토큰 안에서 일어나 그 자리의 local 정보를 지우는 것이 문제다. register는 계산을 없애지 않고 장소만 바꾼다.
2. 어텐션 맵이 지저분하면 feature도 쓸모없나? 그렇지 않다. DINOv2는 아티팩트가 있을 때도 표 2의 depth·segmentation이 강했고 register를 넣은 뒤 더 올랐다. 크게 흔들린 쪽은 LOST처럼 어텐션 정보로 물체 위치를 찾는 방법이다. DINOv2의 VOC 2007 corloc가 35.3에서 55.4로 오른 것이 그 차이다.
3. 책 여백에 낙서한다는 비유는 어디까지 맞나? 메모장(register)을 따로 주면 책 면(패치)이 깨끗해진다는 데까지는 맞다. 모델은 그 칸의 픽셀과 위치를 지우고 이미지 전체 정보를 담으니, 여백에 덧쓰는 낙서보다 칸의 용도를 바꾸는 일에 가깝다고 본문이 먼저 적어 두었다.

### 아직 막히는 곳

- 무엇이 아티팩트를 켜는가? 학습 방식, 모델 크기, 학습 길이가 모두 관여한다는 데서 논문이 멈춘다. MAE에는 loss가 패치 지역에만 걸린다는 가설이 붙어 있지만, DINO가 깨끗한 이유는 이 노트에 없다.
- OpenCLIP의 value projection은 왜 register 없이도 outlier를 걸러 내는 것처럼 보이나? outlier가 null space에 있는 듯하다는 데까지만 있다.
- register의 norm은 왜 예전 outlier보다 몇 단계의 값으로 나뉘어 보이나?
